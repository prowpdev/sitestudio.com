import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import JSZip from 'jszip';
import type { ClientDomainRecord, PageBlock, PageDocument } from '../src/types/page';
import { PALETTE_MAP } from '../src/lib/theme';

const execFileAsync = promisify(execFile);

interface StandaloneBundleAssets {
  jsFilename: string;
  jsBuffer: Buffer;
  cssFilename: string;
  cssBuffer: Buffer;
}

let inFlightBuild: Promise<StandaloneBundleAssets> | null = null;

function getNewestSourceMtimeMs(rootDir: string): number {
  const watched = [
    'standalone.html',
    'vite.standalone.config.ts',
    'src/standalone-main.tsx',
    'src/index.css',
    'src/lib/theme.ts',
    'src/lib/domainResolver.ts',
    'src/types/page.ts',
    'src/components/BlockRenderer.tsx',
    'src/components/PageChrome.tsx',
    'src/components/DynamicPageRenderer.tsx',
    'src/components/NotFoundPage.tsx',
    'src/components/ResilientImage.tsx',
  ];
  let latest = 0;
  for (const rel of watched) {
    const full = path.resolve(rootDir, rel);
    if (fs.existsSync(full)) {
      const mtime = fs.statSync(full).mtimeMs;
      if (mtime > latest) latest = mtime;
    }
  }
  return latest;
}

function readBuiltAssetsFromDisk(outDir: string): StandaloneBundleAssets | null {
  const assetsDir = path.resolve(outDir, 'assets');
  const htmlFile = path.resolve(outDir, 'standalone.html');
  if (!fs.existsSync(assetsDir) || !fs.existsSync(htmlFile)) return null;

  const files = fs.readdirSync(assetsDir);
  const jsFile = files.find((f) => f.endsWith('.js'));
  const cssFile = files.find((f) => f.endsWith('.css'));
  if (!jsFile || !cssFile) return null;

  return {
    jsFilename: jsFile,
    jsBuffer: fs.readFileSync(path.resolve(assetsDir, jsFile)),
    cssFilename: cssFile,
    cssBuffer: fs.readFileSync(path.resolve(assetsDir, cssFile)),
  };
}

export async function ensureStandaloneBundle(rootDir: string): Promise<StandaloneBundleAssets> {
  const outDir = path.resolve(rootDir, 'dist-standalone');
  const htmlMarker = path.resolve(outDir, 'standalone.html');

  if (fs.existsSync(htmlMarker)) {
    const buildMtime = fs.statSync(htmlMarker).mtimeMs;
    const srcMtime = getNewestSourceMtimeMs(rootDir);
    if (buildMtime >= srcMtime) {
      const cached = readBuiltAssetsFromDisk(outDir);
      if (cached) return cached;
    }
  }

  if (!inFlightBuild) {
    inFlightBuild = (async () => {
      const viteCli = path.resolve(rootDir, 'node_modules', 'vite', 'bin', 'vite.js');
      const configFile = path.resolve(rootDir, 'vite.standalone.config.ts');
      await execFileAsync(
        process.execPath,
        [viteCli, 'build', '--config', configFile],
        { cwd: rootDir, env: { ...process.env, NODE_ENV: 'production' } }
      );
      const built = readBuiltAssetsFromDisk(outDir);
      if (!built) {
        throw new Error('Standalone client bundle did not emit expected JS/CSS assets.');
      }
      return built;
    })().finally(() => {
      inFlightBuild = null;
    });
  }

  return inFlightBuild;
}

function escapeHtml(text: string): string {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function resolveConfinedAsset(baseDir: string, relativePath: string): string | null {
  const cleanRel = relativePath.replace(/^\/+/, '');
  const full = path.resolve(baseDir, cleanRel);
  if (!full.startsWith(baseDir + path.sep)) {
    return null;
  }
  return fs.existsSync(full) && fs.statSync(full).isFile() ? full : null;
}

interface CollectedImage {
  zipPath: string;
  buffer: Buffer;
}

function collectAndRewriteAssets(
  page: PageDocument,
  rootDir: string
): {
  rewrittenPage: PageDocument;
  images: CollectedImage[];
  ogImageZipPath: string | null;
  faviconZipPath: string | null;
} {
  const srcAssetsImagesDir = path.resolve(rootDir, 'src', 'assets', 'images');
  const uploadsDir = path.resolve(rootDir, 'public', 'uploads');
  const collectedMap = new Map<string, CollectedImage>();
  const usedBasenames = new Set<string>();

  const mapAssetUrl = (rawUrl?: string): string => {
    if (!rawUrl || typeof rawUrl !== 'string') return '';
    const trimmed = rawUrl.trim();
    if (!trimmed) return '';

    let sourcePath: string | null = null;
    if (trimmed.startsWith('/src/assets/images/')) {
      const rel = trimmed.slice('/src/assets/images/'.length);
      sourcePath = resolveConfinedAsset(srcAssetsImagesDir, rel);
    } else if (trimmed.startsWith('/uploads/')) {
      const rel = trimmed.slice('/uploads/'.length);
      sourcePath = resolveConfinedAsset(uploadsDir, rel);
    }

    if (!sourcePath) {
      // External https:// or already-relative URL
      return trimmed.startsWith('/src/assets/') ? '' : trimmed;
    }

    const existing = collectedMap.get(sourcePath);
    if (existing) {
      return `./${existing.zipPath}`;
    }

    let filename = path.basename(sourcePath).replace(/[^a-zA-Z0-9._-]/g, '-');
    if (usedBasenames.has(filename)) {
      const ext = path.extname(filename);
      const stem = path.basename(filename, ext);
      filename = `${stem}-${usedBasenames.size + 1}${ext}`;
    }
    usedBasenames.add(filename);

    const zipPath = `assets/images/${filename}`;
    const buffer = fs.readFileSync(sourcePath);
    collectedMap.set(sourcePath, { zipPath, buffer });
    return `./${zipPath}`;
  };

  const cloned: PageDocument = structuredClone(page);
  if (cloned.branding?.logoUrl) {
    cloned.branding = {
      ...cloned.branding,
      logoUrl: mapAssetUrl(cloned.branding.logoUrl),
    };
  }

  cloned.blocks = cloned.blocks.map((block): PageBlock => {
    switch (block.type) {
      case 'heading':
        return { ...block, imageUrl: mapAssetUrl(block.imageUrl) };
      case 'image':
        return { ...block, url: mapAssetUrl(block.url) };
      case 'gallery':
        return {
          ...block,
          items: block.items.map((item) => ({ ...item, url: mapAssetUrl(item.url) })),
        };
      case 'heroSlider':
        return {
          ...block,
          slides: block.slides.map((s) => ({ ...s, imageUrl: mapAssetUrl(s.imageUrl) })),
        };
      case 'masonryGallery':
        return {
          ...block,
          items: block.items.map((item) => ({ ...item, url: mapAssetUrl(item.url) })),
        };
      case 'imageSlider':
        return {
          ...block,
          slides: block.slides.map((s) => ({ ...s, url: mapAssetUrl(s.url) })),
        };
      case 'cardsSlider':
        return {
          ...block,
          cards: block.cards.map((c) => ({ ...c, imageUrl: mapAssetUrl(c.imageUrl) })),
        };
      case 'promoBanner':
        return {
          ...block,
          imageUrl: block.imageUrl ? mapAssetUrl(block.imageUrl) : '',
        };
      case 'productCards':
        return {
          ...block,
          items: block.items.map((item) => ({
            ...item,
            imageUrl: mapAssetUrl(item.imageUrl),
          })),
        };
      case 'media':
        return { ...block, posterUrl: mapAssetUrl(block.posterUrl) };
      default:
        return block;
    }
  });

  if (cloned.seo.ogImage) {
    cloned.seo.ogImage = mapAssetUrl(cloned.seo.ogImage);
  }
  if (cloned.seo.faviconUrl) {
    cloned.seo.faviconUrl = mapAssetUrl(cloned.seo.faviconUrl);
  }

  let ogImagePath = cloned.seo.ogImage || '';
  if (!ogImagePath) {
    for (const block of cloned.blocks) {
      if (block.type === 'heroSlider' && block.slides[0]?.imageUrl) {
        ogImagePath = block.slides[0].imageUrl;
        break;
      }
      if (block.type === 'heading' && block.imageUrl) {
        ogImagePath = block.imageUrl;
        break;
      }
      if (block.type === 'image' && block.url) {
        ogImagePath = block.url;
        break;
      }
      if (block.type === 'imageSlider' && block.slides[0]?.url) {
        ogImagePath = block.slides[0].url;
        break;
      }
      if (block.type === 'masonryGallery' && block.items[0]?.url) {
        ogImagePath = block.items[0].url;
        break;
      }
      if (block.type === 'cardsSlider' && block.cards[0]?.imageUrl) {
        ogImagePath = block.cards[0].imageUrl;
        break;
      }
      if (block.type === 'productCards' && block.items[0]?.imageUrl) {
        ogImagePath = block.items[0].imageUrl;
        break;
      }
      if (block.type === 'promoBanner' && block.imageUrl) {
        ogImagePath = block.imageUrl;
        break;
      }
    }
  }

  const normalizedOgRel = ogImagePath
    ? ogImagePath.startsWith('./')
      ? ogImagePath.slice(2)
      : ogImagePath
    : null;

  const faviconRel = cloned.seo.faviconUrl
    ? cloned.seo.faviconUrl.startsWith('./')
      ? cloned.seo.faviconUrl.slice(2)
      : cloned.seo.faviconUrl
    : null;

  return {
    rewrittenPage: cloned,
    images: Array.from(collectedMap.values()),
    ogImageZipPath: normalizedOgRel,
    faviconZipPath: faviconRel,
  };
}

function getPaletteAccentHex(paletteId: PageDocument['theme']['palette']): string {
  switch (paletteId) {
    case 'alabaster-teal':
      return '#0F766E';
    case 'obsidian-amber':
      return '#D97706';
    case 'limestone-lagoon':
      return '#0E7490';
    case 'ivory-pine':
      return '#14532D';
    case 'stone-cobalt':
    default:
      return '#1E3A8A';
  }
}

function generateDefaultFaviconSvg(page: PageDocument): string {
  const bg = getPaletteAccentHex(page.theme.palette);
  const initial = escapeHtml((page.name.trim()[0] || 'F').toUpperCase());
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="${bg}" />
  <text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-weight="700" font-size="30">${initial}</text>
</svg>
`;
}

function generateClientIndexHtml(options: {
  page: PageDocument;
  primaryDomain: string;
  cssFilename: string;
  jsFilename: string;
  ogImagePath: string | null;
  faviconHref: string;
  faviconMime: string;
}): string {
  const { page, primaryDomain, cssFilename, jsFilename, ogImagePath, faviconHref, faviconMime } =
    options;
  const title = escapeHtml(page.seo.title || page.name);
  const description = escapeHtml(page.seo.description || page.tagline || page.name);
  const keywords = escapeHtml(page.seo.keywords || page.industry);
  const ogTitle = escapeHtml(page.seo.ogTitle || page.seo.title || page.name);
  const ogDescription = escapeHtml(
    page.seo.ogDescription || page.seo.description || page.tagline || page.name
  );
  const robots = page.seo.noIndex ? 'noindex, nofollow' : 'index, follow';
  const canonicalUrl = `https://${primaryDomain}/`;

  let ogImageFull = '';
  if (ogImagePath) {
    if (ogImagePath.startsWith('https://') || ogImagePath.startsWith('http://')) {
      ogImageFull = ogImagePath;
    } else {
      ogImageFull = `https://${primaryDomain}/${ogImagePath.replace(/^\/+/, '')}`;
    }
  }

  // Escape '<' as \u003c to prevent closing </script> tags inside embedded JSON
  const safeEmbeddedJson = JSON.stringify(page).replace(/</g, '\\u003c');

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${title}</title>
    <meta name="description" content="${description}" />
    <meta name="keywords" content="${keywords}" />
    <meta name="robots" content="${robots}" />
    <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
    <link rel="icon" type="${escapeHtml(faviconMime)}" href="${escapeHtml(faviconHref)}" />

    <meta property="og:type" content="website" />
    <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
    <meta property="og:title" content="${ogTitle}" />
    <meta property="og:description" content="${ogDescription}" />${
    ogImageFull
      ? `\n    <meta property="og:image" content="${escapeHtml(ogImageFull)}" />`
      : ''
  }

    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${ogTitle}" />
    <meta name="twitter:description" content="${ogDescription}" />${
    ogImageFull
      ? `\n    <meta name="twitter:image" content="${escapeHtml(ogImageFull)}" />`
      : ''
  }

    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@500;600;700&display=swap"
      rel="stylesheet"
    />
    <link rel="stylesheet" href="./assets/${escapeHtml(cssFilename)}" />
  </head>
  <body class="antialiased selection:bg-slate-900 selection:text-white">
    <div id="root"></div>
    <script id="client-page-config" type="application/json">${safeEmbeddedJson}</script>
    <script type="module" src="./assets/${escapeHtml(jsFilename)}"></script>
  </body>
</html>
`;
}

function generateClient404Html(options: {
  page: PageDocument;
  primaryDomain: string;
  cssFilename: string;
  faviconHref: string;
  faviconMime: string;
}): string {
  const { page, primaryDomain, cssFilename, faviconHref, faviconMime } = options;
  const tokens = PALETTE_MAP[page.theme.palette] || PALETTE_MAP['stone-cobalt'];
  const accentHex = getPaletteAccentHex(page.theme.palette);

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Page Not Found — ${escapeHtml(page.name)}</title>
    <meta name="robots" content="noindex, nofollow" />
    <link rel="icon" type="${escapeHtml(faviconMime)}" href="/${escapeHtml(faviconHref.replace(/^\.\//, ''))}" />
    <link rel="stylesheet" href="/assets/${escapeHtml(cssFilename)}" />
    <style>
      body { margin: 0; font-family: system-ui, -apple-system, sans-serif; }
      .fallback-404 { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 24px; }
      .fallback-card { max-width: 480px; width: 100%; border-radius: 12px; border: 1px solid #e2e8f0; padding: 36px; background: #ffffff; color: #0f172a; }
      .fallback-btn { display: inline-flex; align-items: center; padding: 10px 18px; border-radius: 8px; background: ${accentHex}; color: #ffffff; text-decoration: none; font-size: 13px; font-weight: 600; }
    </style>
  </head>
  <body class="${tokens.pageBg} ${tokens.textPrimary} antialiased">
    <main class="fallback-404">
      <div class="fallback-card ${tokens.surfaceBg} ${tokens.border} ${tokens.textPrimary}">
        <p class="text-xs font-mono uppercase tracking-wider ${tokens.textMuted}" style="margin:0 0 12px 0;">HTTP 404</p>
        <h1 class="text-2xl font-bold tracking-tight" style="margin:0 0 10px 0;">Page Not Found</h1>
        <p class="text-sm leading-relaxed ${tokens.textSecondary}" style="margin:0 0 24px 0;">
          The path you requested on <strong>${escapeHtml(primaryDomain)}</strong> does not exist. Return to the ${escapeHtml(page.name)} homepage below.
        </p>
        <a href="/" class="fallback-btn">Return to ${escapeHtml(page.name)}</a>
      </div>
    </main>
  </body>
</html>
`;
}

function generateApacheHtaccess(primaryDomain: string, aliasDomains: string[]): string {
  const escapedDomain = primaryDomain.replace(/\./g, '\\.');
  const extraRedirects = aliasDomains
    .filter((d) => d !== primaryDomain)
    .map((d) => `  RewriteCond %{HTTP_HOST} ^(www\\.)?${d.replace(/\./g, '\\.')}$ [NC,OR]`)
    .join('\n');

  return `# Standalone cPanel / Apache Configuration for ${primaryDomain}
DirectoryIndex index.html
Options -Indexes
ErrorDocument 404 /404.html

<IfModule mod_rewrite.c>
  RewriteEngine On

  # Enforce HTTPS while preserving Let's Encrypt validation
  RewriteCond %{REQUEST_URI} !^/\\.well-known/
  RewriteCond %{HTTPS} !=on
  RewriteCond %{HTTP:X-Forwarded-Proto} !https [NC]
  RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

  # Canonicalize www.${primaryDomain}${aliasDomains.length > 1 ? ' and alias domains' : ''} -> ${primaryDomain}
${extraRedirects ? `${extraRedirects}\n` : ''}  RewriteCond %{HTTP_HOST} ^www\\.${escapedDomain}$ [NC]
  RewriteRule ^ https://${primaryDomain}%{REQUEST_URI} [L,R=301]

  # Serve existing files and assets cleanly; unknown paths hit ErrorDocument 404
  RewriteCond %{REQUEST_FILENAME} -f [OR]
  RewriteCond %{REQUEST_FILENAME} -d
  RewriteRule ^ - [L]
</IfModule>

<IfModule mod_headers.c>
  Header always set X-Content-Type-Options "nosniff"
  Header always set Referrer-Policy "strict-origin-when-cross-origin"
  <FilesMatch "\\.(js|css|jpg|jpeg|png|webp|svg|woff2)$">
    Header set Cache-Control "public, max-age=2592000, immutable"
  </FilesMatch>
  <FilesMatch "\\.(html|json)$">
    Header set Cache-Control "no-cache, must-revalidate"
  </FilesMatch>
</IfModule>

<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css application/javascript application/json image/svg+xml
</IfModule>
`;
}

function generateDeploymentReadme(
  page: PageDocument,
  primaryDomain: string,
  allDomains: string[],
  documentRootHint?: string
): string {
  const folder = documentRootHint || `/home/username/clients/${page.slug}`;
  return `${page.name} — cPanel Independent Deployment Package
====================================================

Primary Domain : ${primaryDomain}
All Domains    : ${allDomains.join(', ')}
Suggested Root : ${folder}
Exported At    : ${new Date().toISOString()}

cPanel Deployment Steps:
1. Open cPanel -> Domains -> Create A New Domain (or Manage existing domain).
2. Enter "${primaryDomain}" and set its Document Root to:
   ${folder}
   (If you use alias domains like ${allDomains.filter((d) => d !== primaryDomain).join(', ') || 'www.' + primaryDomain}, point them to the same folder.)
3. Open cPanel -> File Manager -> navigate to ${folder}.
4. Upload this ZIP archive and click "Extract".
5. Verify hidden files are visible ("Settings -> Show Hidden Files (dotfiles)") so ".htaccess" is present in ${folder}.
6. Enable AutoSSL in cPanel -> SSL/TLS Status so HTTPS resolves automatically.
7. Visit https://${primaryDomain}/ and verify:
   - Homepage loads cleanly and refreshes without 404
   - Anchor links (#...) scroll cleanly
   - Unknown URLs display the custom 404 page (/404.html)
`;
}

export async function buildClientExportZip(options: {
  page: PageDocument;
  domains: ClientDomainRecord[];
  primaryDomainOverride?: string;
  rootDir: string;
}): Promise<{
  zipBuffer: Buffer;
  archiveFilename: string;
  exportedDomain: string;
  assetCount: number;
  fileList: string[];
}> {
  const { page, domains, primaryDomainOverride, rootDir } = options;
  const primaryRecord = domains.find((d) => d.isPrimary) || domains[0];
  const exportedDomain =
    primaryDomainOverride ||
    primaryRecord?.domain ||
    `${page.slug}.example.com`;

  const bundleAssets = await ensureStandaloneBundle(rootDir);
  const { rewrittenPage, images, ogImageZipPath, faviconZipPath } =
    collectAndRewriteAssets(page, rootDir);

  const zip = new JSZip();

  // Add compiled standalone Vite JS & CSS
  zip.file(`assets/${bundleAssets.jsFilename}`, bundleAssets.jsBuffer);
  zip.file(`assets/${bundleAssets.cssFilename}`, bundleAssets.cssBuffer);

  // Add client-specific referenced images
  for (const img of images) {
    zip.file(img.zipPath, img.buffer);
  }

  // Favicon
  let faviconHref = './favicon.svg';
  let faviconMime = 'image/svg+xml';
  if (faviconZipPath && !faviconZipPath.startsWith('http')) {
    faviconHref = `./${faviconZipPath}`;
    faviconMime = faviconZipPath.endsWith('.png')
      ? 'image/png'
      : faviconZipPath.endsWith('.jpg') || faviconZipPath.endsWith('.jpeg')
      ? 'image/jpeg'
      : 'image/webp';
  } else if (faviconZipPath && faviconZipPath.startsWith('http')) {
    faviconHref = faviconZipPath;
    faviconMime = 'image/png';
  } else {
    zip.file('favicon.svg', generateDefaultFaviconSvg(rewrittenPage));
  }

  // Generate index.html, 404.html, page.config.json, .htaccess, README
  const indexHtml = generateClientIndexHtml({
    page: rewrittenPage,
    primaryDomain: exportedDomain,
    cssFilename: bundleAssets.cssFilename,
    jsFilename: bundleAssets.jsFilename,
    ogImagePath: ogImageZipPath,
    faviconHref,
    faviconMime,
  });

  const notFoundHtml = generateClient404Html({
    page: rewrittenPage,
    primaryDomain: exportedDomain,
    cssFilename: bundleAssets.cssFilename,
    faviconHref,
    faviconMime,
  });

  const allDomainHostnames = Array.from(
    new Set([exportedDomain, ...domains.map((d) => d.domain)])
  );

  const htaccess = generateApacheHtaccess(exportedDomain, allDomainHostnames);
  const readme = generateDeploymentReadme(
    rewrittenPage,
    exportedDomain,
    allDomainHostnames,
    primaryRecord?.documentRoot
  );

  zip.file('index.html', indexHtml);
  zip.file('404.html', notFoundHtml);
  zip.file('page.config.json', JSON.stringify(rewrittenPage, null, 2));
  zip.file('.htaccess', htaccess);
  zip.file('DEPLOYMENT-README.txt', readme);

  const zipBuffer = await zip.generateAsync({
    type: 'nodebuffer',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });

  const safeDomainTag = exportedDomain.replace(/[^a-z0-9.-]/gi, '-');
  const archiveFilename = `${page.slug}-${safeDomainTag}-cpanel.zip`;
  const fileList = Object.keys(zip.files).filter((k) => !zip.files[k].dir);

  return {
    zipBuffer,
    archiveFilename,
    exportedDomain,
    assetCount: images.length + 2, // images + JS + CSS
    fileList,
  };
}
