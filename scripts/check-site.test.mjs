import assert from "node:assert/strict";
import { readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { deflateSync } from "node:zlib";
import test from "node:test";

import { checkSite, contrast, pngContentStats } from "./check-site.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const site = JSON.parse(await readFile(join(root, "data", "site.json"), "utf8"));
const page = (file) => readFile(join(root, "site", file), "utf8");

async function pngHeader(path) {
  const buffer = await readFile(join(root, "site", path));
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20), colorType: buffer[25] };
}

test("SITE-ROUTES publikuje 9 płaskich tras z data/site.json: lang=pl, linki względne bez rozszerzeń, canonical z publicOrigin, robots i sitemap", async () => {
  const report = await checkSite(root);

  assert.equal(report.routeCount, 9);
  assert.equal(report.language, "pl");
  assert.equal(report.publicOrigin, "https://kgpsp.github.io");
  assert.equal(report.basePath, "/alarm-soia-public/");
  assert.deepEqual(
    site.routes.map((route) => route.file),
    ["index.html", "polityka-prywatnosci.html", "pomoc.html", "bezpieczenstwo.html", "wydania.html", "dane-i-prywatnosc.html", "dostepnosc.html", "informacje-prawne.html", "404.html"],
  );
  assert.equal(report.sitemapRoutes.length, 8);
  assert.ok(report.sitemapRoutes.every((url) => url.startsWith(`${site.publicOrigin}${site.basePath}`)));
  assert.ok(!report.sitemapRoutes.some((url) => url.endsWith("/404")));

  for (const route of site.routes) {
    const html = await page(route.file);
    const canonical = `${site.publicOrigin}${site.basePath}${route.path}`;
    assert.match(html, /<html lang="pl">/u, route.file);
    assert.ok(html.includes(`<link rel="canonical" href="${canonical}">`), `${route.file}: canonical`);
    if (route.noindex) {
      // Strona błędu jest serwowana pod dowolną ścieżką — linki od basePath, nie względne.
      assert.ok(html.includes(`<link rel="stylesheet" href="${site.basePath}assets/css/alarm-`), `${route.file}: arkusz od basePath`);
      for (const [, link] of html.matchAll(/(?:href|src)="([^"#][^"]*)"/gu)) {
        if (/^(?:https?:|mailto:)/u.test(link)) continue;
        assert.ok(link.startsWith(site.basePath), `${route.file}: link ${link} nie zaczyna się od ${site.basePath}`);
      }
    } else {
      assert.doesNotMatch(html, /href="\/[^"]*"/u, `${route.file}: link bezwzględny`);
    }
    assert.doesNotMatch(html, /href="[^"]*\.html"/u, `${route.file}: link z rozszerzeniem .html`);
    assert.match(html, /<nav class="site-nav" aria-label="Główna nawigacja">/u, route.file);
    assert.match(html, /<nav class="footer-links" aria-label="Informacje uzupełniające">/u, route.file);
  }
  const notFound = await page("404.html");
  assert.match(notFound, /<meta name="robots" content="noindex">/u);
  assert.doesNotMatch(notFound, /aria-current/u);
  const robots = await readFile(join(root, "site", "robots.txt"), "utf8");
  assert.match(robots, /^Allow: \/$/mu);
  assert.ok(robots.includes(`Sitemap: ${site.publicOrigin}${site.basePath}sitemap.xml`));
});

test("SITE-CHECK kończy się bez naruszeń: zero zewnętrznych zasobów runtime, formularzy, trackerów i zakazanych wzorców; CSS z fingerprintem; kontrast ≥ 4,5:1", async () => {
  const report = await checkSite(root);

  assert.deepEqual(report.externalRuntimeUrls, []);
  assert.deepEqual(report.forbiddenMatches, []);
  assert.match(report.stylesheetAsset, /^assets\/css\/alarm-[a-f0-9]{8}\.css$/u);
  assert.equal(report.screenshotAspectRatio, "9 / 16");
  assert.ok(report.contrastPairs.length >= 10);
  assert.ok(report.contrastMinimum >= 4.5, `kontrast minimalny ${report.contrastMinimum}`);
  assert.ok(contrast("#FFFFFF", "#B42318") >= 4.5);
  assert.ok(contrast("#1C5BB0", "#FFFFFF") >= 4.5);
  for (const route of site.routes) {
    const html = await page(route.file);
    assert.doesNotMatch(html, /<script\b|<form\b|<iframe\b/iu, route.file);
    assert.doesNotMatch(html, /googletagmanager|google-analytics|fonts\.googleapis/iu, route.file);
  }
});

test("SITE-CHECK trzyma e-maile na właściwych stronach: pomoc@ na pomocy, iod@ tylko w polityce i na stronie Dane i prywatność", async () => {
  const support = await page("pomoc.html");
  const privacy = await page("polityka-prywatnosci.html");
  const summary = await page("dane-i-prywatnosc.html");
  const home = await page("index.html");
  const security = await page("bezpieczenstwo.html");

  assert.match(support, /mailto:pomoc@kg\.straz\.gov\.pl/u);
  assert.doesNotMatch(support, /informacje@kg\.straz\.gov\.pl/u);
  assert.doesNotMatch(support, /iod@kg\.straz\.gov\.pl/u);
  assert.doesNotMatch(home, /iod@kg\.straz\.gov\.pl/u);
  assert.doesNotMatch(security, /iod@kg\.straz\.gov\.pl/u);
  assert.match(privacy, /mailto:iod@kg\.straz\.gov\.pl/u);
  assert.match(summary, /mailto:iod@kg\.straz\.gov\.pl/u);
  assert.match(security, /ALARM\.SOIA — bezpieczeństwo/u);
});

test("SITE-CHECK odrzuca prywatną ścieżkę lokalną dodaną gdziekolwiek w publicznym repozytorium", async () => {
  const leakPath = join(root, "temporary-private-leak.txt");
  await writeFile(leakPath, ["", "Users", "example", "private-source"].join("/"), "utf8");
  try {
    await assert.rejects(() => checkSite(root), /temporary-private-leak\.txt/u);
  } finally {
    await rm(leakPath, { force: true });
  }
});

test("ASSETS-DIMS grafiki sklepowe mają wymagane wymiary i typ koloru odczytany z nagłówka PNG", async () => {
  const report = await checkSite(root);

  assert.ok(report.googlePhoneScreenshots >= 4, `zrzutów telefonu Play: ${report.googlePhoneScreenshots}`);
  assert.ok(report.iphoneScreenshots >= 4, `zrzutów iPhone 6.9: ${report.iphoneScreenshots}`);
  assert.ok(report.iphone65Screenshots >= 4, `zrzutów iPhone 6.5: ${report.iphone65Screenshots}`);
  assert.equal(report.tabletAssets, 0);
  assert.deepEqual(await pngHeader("assets/google-play/feature-graphic.png"), { width: 1024, height: 500, colorType: 2 });
  const icon = await pngHeader("assets/google-play/icon-512.png");
  assert.equal(icon.width, 512);
  assert.equal(icon.height, 512);
  assert.ok([2, 6].includes(icon.colorType), `ikona: typ koloru ${icon.colorType}`);
  const og = await pngHeader("assets/og/og-image.png");
  assert.equal(og.width, 1200);
  assert.equal(og.height, 630);
  for (const [path, header] of Object.entries(report.pngs)) {
    if (path.startsWith("assets/google-play/phone/")) assert.deepEqual(header, { width: 1080, height: 1920, colorType: 2 }, path);
    if (path.startsWith("assets/app-store/iphone-6.9/")) assert.deepEqual(header, { width: 1320, height: 2868, colorType: 2 }, path);
    if (path.startsWith("assets/app-store/iphone-6.5/")) assert.deepEqual(header, { width: 1284, height: 2778, colorType: 2 }, path);
  }
  const mark = await readFile(join(root, "site", "assets/branding/alarm-soia-mark.svg"), "utf8");
  assert.match(mark, /^<svg /u);
  assert.match(mark, /#B42318/u);
});

test("PRIVACY-FACTS polityka prywatności pokrywa każde pole z data/dane-przekazywane.json, a strona Dane i prywatność streszcza je w tabeli", async () => {
  const report = await checkSite(root);
  const facts = JSON.parse(await readFile(join(root, "data", "dane-przekazywane.json"), "utf8"));

  assert.deepEqual(report.privacyFacts.missing, []);
  assert.equal(facts.zadania[0].id, "rejestracja-push");
  assert.equal(facts.zadania[0].pola.length, 6);
  for (const label of ["token", "platform", "environment", "wersj", "TERYT", "priorytet", "alarm.gov.pl", "Apple", "analityk", "iod@kg.straz.gov.pl", "usun"]) {
    assert.ok(report.privacyFacts.required.includes(label), `wymagane słowo-klucz: ${label}`);
  }
  const privacy = await page("polityka-prywatnosci.html");
  for (const pattern of [
    /token/iu, /platform/iu, /environment/iu, /wersj/iu, /TERYT/u, /priorytet/iu,
    /alarm\.gov\.pl/u, /Apple Maps/u, /APNs/u, /FCM/u, /analityk/iu, /awari/iu, /lokalizacj/iu,
    /iod@kg\.straz\.gov\.pl/u, /usun/iu, /Komendant Główny Państwowej Straży Pożarnej/u, /Obowiązuje od (?:19|20) grudnia 2026 r\. Poprzednie wersje obowiązywały od 18 grudnia 2026 r\./u, /18 grudnia 2026/u, /16 grudnia 2026/u, /15 grudnia 2026/u, /21 września 2026/u, /Tu, gdzie jesteś/u, /nie zapisuje współrzędnych w swojej bazie i nie wysyła ich do KG PSP/u, /art\. 6 ust\. 1 lit\. e RODO/u, /standardowe klauzule umowne/u, /48 godzin/u,
  ]) {
    assert.match(privacy, pattern);
  }
  const summary = await page("dane-i-prywatnosc.html");
  for (const pattern of [/<table class="data-table">/u, /token/iu, /TERYT/u, /priorytet/iu, /Device ID/u, /Device or other IDs/u, /href="polityka-prywatnosci"/u]) {
    assert.match(summary, pattern);
  }
});

test("NO-TWIN-LEFTOVERS żaden plik nie zawiera pozostałości bliźniaczej witryny ani nieprawdziwej deklaracji o braku transmisji", async () => {
  const report = await checkSite(root);
  assert.deepEqual(report.twinLeftovers, []);

  const leakPath = join(root, "temporary-twin-leftover.txt");
  await writeFile(leakPath, ["brak transmisji", "do KG PSP"].join(" "), "utf8");
  try {
    await assert.rejects(() => checkSite(root), /temporary-twin-leftover\.txt/u);
  } finally {
    await rm(leakPath, { force: true });
  }
});

// Minimalny koder PNG (RGBA, filtr 0) — tylko do budowy próbek testowych.
function encodeRgbaPng(width, height, pixelAt) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) raw.set(pixelAt(x, y), y * (width * 4 + 1) + 1 + x * 4);
  }
  const chunk = (type, data) => {
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length);
    return Buffer.concat([length, Buffer.from(type, "latin1"), data, Buffer.alloc(4)]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr.set([8, 6, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from("89504e470d0a1a0a", "hex"), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}

// Zrzut niezaładowanego obrazka: biała plansza, szara ramka i mała ikonka w rogu.
const brokenImagePlaceholder = () =>
  encodeRgbaPng(512, 512, (x, y) => (x === 0 || y === 0 || x === 511 || y === 511 ? [200, 200, 200, 255] : x < 18 && y < 18 ? [120, 160, 90, 255] : [255, 255, 255, 255]));

test("ASSETS-CONTENT ikona 512 ma treść: dekoder PNG odróżnia znak aplikacji od prawie jednolitej planszy", async () => {
  const report = await checkSite(root);
  const icon = report.pngs["assets/google-play/icon-512.png"];
  assert.ok(icon.content.foregroundShare >= 0.05, `ikona: poza tłem ${icon.content.foregroundShare}`);
  assert.ok(icon.content.colors >= 2, `ikona: kolorów ${icon.content.colors}`);

  const blank = pngContentStats(brokenImagePlaceholder());
  assert.ok(blank.foregroundShare < 0.05, `plansza: poza tłem ${blank.foregroundShare}`);
  const transparent = pngContentStats(encodeRgbaPng(64, 64, () => [0, 0, 0, 0]));
  assert.deepEqual(transparent, { colors: 1, foregroundShare: 0 });
  const half = pngContentStats(encodeRgbaPng(64, 64, (x) => (x < 32 ? [180, 35, 24, 255] : [255, 255, 255, 255])));
  assert.equal(half.foregroundShare, 0.5);
});

test("ASSETS-CONTENT SITE-CHECK odrzuca ikonę 512 będącą zrzutem niezaładowanego obrazka", async () => {
  const iconPath = join(root, "site", "assets", "google-play", "icon-512.png");
  const original = await readFile(iconPath);
  await writeFile(iconPath, brokenImagePlaceholder());
  try {
    await assert.rejects(() => checkSite(root), /Grafika prawie jednolita: assets\/google-play\/icon-512\.png/u);
  } finally {
    await writeFile(iconPath, original);
  }
});

test("PRIVACY-FACTS opcjonalna lokalizacja: strony opisują „Tu, gdzie jesteś” i deklarowaną przybliżoną lokalizację zamiast twierdzić, że aplikacja nie czyta położenia albo nie zbiera lokalizacji; SITE-CHECK odrzuca takie twierdzenie", async () => {
  const facts = JSON.parse(await readFile(join(root, "data", "dane-przekazywane.json"), "utf8"));
  assert.ok(facts.lokalizacja, "data/dane-przekazywane.json: blok lokalizacja");
  assert.doesNotMatch(facts.brak.join(" "), /lokalizacj/iu);
  for (const route of site.routes) {
    assert.doesNotMatch(await page(route.file), /nie czyta (?:położenia|lokalizacji)|brak lokalizacji|lokalizacj\p{L}* nie (?:jest|są) zbieran/iu, route.file);
  }
  for (const file of ["polityka-prywatnosci.html", "dane-i-prywatnosc.html", "pomoc.html"]) {
    assert.match(await page(file), /Tu, gdzie jesteś/u, file);
  }
  for (const file of ["polityka-prywatnosci.html", "dane-i-prywatnosc.html"]) {
    const html = await page(file);
    assert.match(html, /przybliżon\p{L}* lokalizacj/iu, file);
    assert.match(html, /tokenem urządzenia/u, file);
  }
  assert.match(await page("dane-i-prywatnosc.html"), /Location → Coarse Location/u);
  const helpPath = join(root, "site", "pomoc.html");
  const original = await readFile(helpPath, "utf8");
  await writeFile(helpPath, original.replace("</main>", "<p>Aplikacja nie czyta położenia telefonu.</p></main>"), "utf8");
  try {
    await assert.rejects(() => checkSite(root), /twierdzenie o braku lokalizacji/u);
    await writeFile(helpPath, original.replace("</main>", "<p>Lokalizacja nie jest zbierana.</p></main>"), "utf8");
    await assert.rejects(() => checkSite(root), /twierdzenie o braku lokalizacji/u);
  } finally {
    await writeFile(helpPath, original, "utf8");
  }
});

test("PRIVACY-FACTS znacznik pozycji na Mapie: strony opisują znacznik, ograniczenia platform, domyślny brak podkładu i brak cofnięcia zgody przez „Wyłącz”", async () => {
  const facts = JSON.parse(await readFile(join(root, "data", "dane-przekazywane.json"), "utf8"));
  assert.match(facts.lokalizacja.mapa ?? "", /znacznik pozycji rysowany na telefonie/u);
  assert.match(facts.lokalizacja.mapa ?? "", /od wersji 1\.1\.15 na bieżąco po pierwszym poprawnym odczycie/u);
  assert.match(facts.lokalizacja.mapa ?? "", /nie cofa zgody systemowej/u);
  assert.match(facts.lokalizacja.mapa ?? "", /aplikacja nie wysyła współrzędnych znacznika ani kropki do serwera KG PSP; na iPhonie systemowy znacznik MapKit korzysta z usług Apple/u);
  assert.doesNotMatch(facts.lokalizacja.mapa ?? "", /nic nie trafia do serwera/u);
  assert.match(facts.uslugi_platformowe.find((entry) => entry.id === "apple-maps")?.uwaga ?? "", /systemowy znacznik pozycji na mapie Apple rysuje system iOS/u);

  const policy = await page("polityka-prywatnosci.html");
  for (const pattern of [
    /Obowiązuje od (?:19|20) grudnia 2026 r\./u,
    /na ekranie Mapa może być widoczny znacznik Twojej pozycji/u,
    /Na iPhonie z włączonym podkładem Map Apple rysuje go systemowa mapa Apple/u,
    /W wersjach 1\.1\.13–1\.1\.14 w pozostałych przypadkach znacznik pojawiał się dopiero po udanym użyciu przycisku „Pokaż moją pozycję”/u,
    /na iPhonie bez podkładu i w trybie mapy zapisanej w telefonie aplikacja rysowała kropkę w miejscu pomiaru/u,
    /na Androidzie od wersji 11 znacznik rysowała biblioteka mapy, także bez podkładu/u,
    /na Androidzie 7–10 znacznika nie było/u,
    /nie cofa zgody systemowej/u,
    /systemowy znacznik pozycji na mapie Apple rysuje system iOS/u,
    /Znacznik nie prosi o zgodę/u,
    /na Mapie jest też przycisk „Pokaż moją pozycję”/u,
    /system pozwala o nią zapytać, zobaczysz okno systemowe/u,
    /zmień go w ustawieniach telefonu/u,
    /Nie zapisuje tych współrzędnych trwale i nie wysyła ich do KG PSP/u,
    /przelicza położenie na kod powiatu \(TERYT\) na telefonie, nie zapisuje współrzędnych w swojej bazie i nie wysyła ich do KG PSP/u,
    /Usługi lokalizacji systemu działają według zasad Apple, Google i producenta telefonu/u,
    /ustawia kamerę mapy Apple na położeniu telefonu/u,
    /MapKit korzysta z niej także do wyświetlenia znacznika/u,
  ]) {
    assert.match(policy, pattern);
  }
  assert.doesNotMatch(policy, /ani do innych podmiotów/u);
  const summary = await page("dane-i-prywatnosc.html");
  for (const pattern of [
    /ekran Mapa może pokazywać znacznik pozycji/u,
    /kropkę w miejscu pomiaru na iPhonie bez podkładu/u,
    /na Androidzie od wersji 11 znacznik rysowała biblioteka mapy, także bez podkładu/u,
    /nie cofa zgody systemowej/u,
    /Mapa ma też przycisk „Pokaż moją pozycję”/u,
    /Nie zapisuje tych współrzędnych trwale i nie wysyła ich do KG PSP/u,
  ]) {
    assert.match(summary, pattern);
  }
  const help = await page("pomoc.html");
  for (const pattern of [
    /ekran Mapa może pokazywać znacznik Twojej pozycji/u,
    /Aplikacja nie wysyła współrzędnych znacznika do KG PSP/u,
    /Na iPhonie znacznik rysuje MapKit, a usługi Apple przetwarzają dane według własnych zasad/u,
    /Znacznik nie pyta o zgodę/u,
    /przycisk przesuwa mapę na Twoją okolicę/u,
    /Jeśli aplikacja nie ma zgody na lokalizację i system pozwala jeszcze o nią zapytać/u,
    /Przy przyznanej zgodzie przycisk rozpoczyna próbę ustalenia położenia\. Jeśli telefon nie ustali pozycji, aplikacja pokaże komunikat, a mapa nie przesunie się na Twoją okolicę/u,
    /Gdy pozycja jest dostępna, przycisk przesuwa mapę na Twoją okolicę/u,
    /zmień go w ustawieniach telefonu/u,
    /Na iPhonie natywny znacznik jest tylko na systemowej mapie Apple, czyli po włączeniu podkładu Map Apple/u,
    /a Android od wersji 11 — znacznik, także bez podkładu/u,
    /Przycisk „Wyłącz” nie cofa zgody systemowej/u,
    /Mapa domyślnie pokazuje granice i ostrzeżenia bez podkładu mapy/u,
  ]) {
    assert.match(help, pattern);
  }
  assert.doesNotMatch(help, /bez wysyłania współrzędnych/u);
  assert.doesNotMatch(help, /od razu ustala położenie/u);
  const security = await page("bezpieczenstwo.html");
  for (const pattern of [
    /Mapa może pokazać lokalnie znacznik pozycji/u,
    /na Androidzie od wersji 11 znacznik rysowała biblioteka mapy, także bez podkładu/u,
    /nie są zapisywane trwale ani wysyłane do KG PSP/u,
    /Przycisk „Pokaż moją pozycję” \(od wersji 1\.1\.12, na iPhonie od 1\.1\.13\) przesuwa mapę/u,
  ]) {
    assert.match(security, pattern);
  }
});

test("PRIVACY-FACTS lokalizacja dokładna (1.1.13): polityka, Pomoc, Dane i prywatność i Bezpieczeństwo opisują wybór dokładna/przybliżona na Androidzie, brak tła, niezmienione kategorie i współrzędne z adresatem KG PSP; bez starych fraz poza historią wydań", async () => {
  const policy = await page("polityka-prywatnosci.html");
  for (const pattern of [
    /Na Androidzie od wersji 1\.1\.13 prosi o lokalizację dokładną na czas używania aplikacji; na Androidzie 12 i nowszym możesz w oknie systemu wybrać zamiast niej przybliżoną\. Aplikacja nie ustala położenia w tle\./u,
    /korzystają z lokalizacji dokładnej \(GPS\), jeśli udzielisz na nią zgody/u,
    /Mapa może użyć ostatniej pozycji ustalonej przez system w ciągu ostatnich 5 minut/u,
    /Tak pozostaje także od wersji 1\.1\.13, mimo że telefon może mierzyć położenie dokładnie: dokładnych współrzędnych aplikacja nie wysyła do KG PSP\./u,
  ]) {
    assert.match(policy, pattern);
  }
  const summary = await page("dane-i-prywatnosc.html");
  for (const pattern of [
    /dla wersji 1\.1\.12 i 1\.1\.13 \(stan na/u,
    /Location → Coarse Location/u,
    /Lokalizacja → Przybliżona lokalizacja/u,
    /współrzędne nie są wysyłane do KG PSP\. Kod trafia/u,
    /Od wersji 1\.1\.13 telefon może mierzyć położenie dokładnie, ale dokładnych współrzędnych aplikacja nie wysyła do KG PSP, więc deklaracje się nie zmieniły\./u,
    /Android od wersji 1\.1\.13 — o lokalizację dokładną na czas używania aplikacji \(na Androidzie 12 i nowszym możesz wybrać przybliżoną\)/u,
  ]) {
    assert.match(summary, pattern);
  }
  const help = await page("pomoc.html");
  assert.match(help, /Ta funkcja nie wysyła współrzędnych do KG PSP\./u);
  assert.match(help, /Android od wersji 1\.1\.13 prosi o lokalizację dokładną na czas używania aplikacji; na Androidzie 12 i nowszym możesz wybrać przybliżoną/u);
  assert.match(await page("bezpieczenstwo.html"), /współrzędne nie są wysyłane do KG PSP, na serwer trafia tylko kod powiatu/u);
  assert.match(await page("index.html"), /bez wysyłania współrzędnych do KG PSP/u);
  for (const route of site.routes.filter((entry) => entry.file !== "wydania.html")) {
    const html = await page(route.file);
    for (const old of [/prosi tylko o lokalizację przybliżoną/u, /Na Androidzie aplikacja korzysta z lokalizacji przybliżonej/u, /współrzędne nie opuszczają (?:urządzenia|telefonu)/u, /bez wysyłania współrzędnych\.</u]) {
      assert.doesNotMatch(html, old, `${route.file}: ${old}`);
    }
  }
});

test("SITE-STORES strona główna i Pomoc linkują do stron produktu w App Store i Google Play z data/site.json", async () => {
  for (const file of ["index.html", "pomoc.html", "wydania.html"]) {
    const html = await page(file);
    assert.ok(html.includes(`href="${site.storeUrls.appStore}"`), `${file}: link App Store`);
    assert.ok(html.includes(`href="${site.storeUrls.googlePlay}"`), `${file}: link Google Play`);
  }
});

test("PRIVACY-FACTS pozycja na żywo (1.1.15, #996, zakres A): kropka przy otwartej Mapie, bez podążania i bez wysyłki współrzędnych — dane, polityka, Dane i prywatność, Pomoc i Bezpieczeństwo", async () => {
  const facts = JSON.parse(await readFile(join(root, "data", "dane-przekazywane.json"), "utf8"));
  const mapa = facts.lokalizacja.mapa ?? "";
  assert.match(mapa, /od 1\.1\.15 pozycja na żywo/u);
  assert.match(mapa, /bez lokalizacji w tle/u);
  assert.match(mapa, /bez trwałego zapisu i bez wysyłki do serwera KG PSP; deklaracje sklepów bez zmian/u);
  assert.match(mapa, /odczyt z błędem większym niż 3 km lub starszy niż 60 s jest pomijany/u);
  assert.match(mapa, /odczyt kończy się po wyjściu z Mapy, przejściu aplikacji do tła, zasłonięciu aplikacji oknem systemowym, cofnięciu zgody, zmianie podkładu albo nieudanym odczycie/u);
  assert.match(mapa, /od wersji 1\.1\.15 na bieżąco po pierwszym poprawnym odczycie/u);
  assert.doesNotMatch(mapa, /podąż|północ|kolejnych okolic|watchPositionAsync/u);

  const uwaga = facts.uslugi_platformowe.find((entry) => entry.id === "apple-maps")?.uwaga ?? "";
  assert.match(uwaga, /systemowy znacznik pozycji na mapie Apple rysuje system iOS/u);
  assert.doesNotMatch(uwaga, /podąż|kolejnych okolic/u);

  const androidPermissions = facts.uprawnienia.android;
  assert.equal(androidPermissions.length, 23);
  assert.match(androidPermissions[0], /od wersji 1\.1\.15 ta sama zgoda pozwala aplikacji odczytywać położenie na bieżąco/u);
  assert.match(androidPermissions[1], /a od 1\.1\.15 także dla odczytu na żywo na Mapie/u);
  assert.doesNotMatch(androidPermissions.join(" "), /podąż|północ/u);
  assert.doesNotMatch(facts.lokalizacja.pomiar, /od 1\.1\.15/u, "F3: pominięty cały dodatek 1.1.15");
  assert.doesNotMatch(facts.uprawnienia.ios.join(" "), /od wersji 1\.1\.15/u, "F5: pominięty cały dodatek 1.1.15");

  const naZywo = [
    /Od wersji 1\.1\.15 kropka pozycji pojawia się bez dotykania przycisku/u,
    /gdy masz zgodę systemową na lokalizację, a zakładka Mapa jest otwarta i aplikacja jest aktywna, aplikacja odczytuje położenie telefonu na bieżąco i przesuwa kropkę razem z Tobą/u,
    /Kropka z odczytu na bieżąco pojawia się po pierwszym poprawnym odczycie położenia; odczyt z błędem większym niż 3 km lub starszy niż minuta jej nie przesuwa, a odczyt spoza Polski albo nieudany odczyt ją zdejmuje/u,
    /Odczyt na bieżąco kończy się po wyjściu z zakładki Mapa, przejściu aplikacji do tła, zasłonięciu aplikacji oknem systemowym, cofnięciu zgody, zmianie podkładu albo nieudanym odczycie/u,
    /Od wersji 1\.1\.15 ta sama dokładność obowiązuje odczyt pozycji na żywo na Mapie/u,
    /Gdy pomiar przycisku „Pokaż moją pozycję” się przedłuża, Mapa może użyć ostatniej pozycji ustalonej przez system w ciągu ostatnich 5 minut/u,
    /Odczyt na bieżąco pomija odczyty starsze niż 60 s i z błędem większym niż 3 km/u,
    /ALARM\.SOIA używa wyniku w pamięci, do ustawienia widoku mapy i — od wersji 1\.1\.15 na iPhonie oraz na Androidzie od wersji 11 — do narysowania kropki/u,
    /współrzędne służą wyłącznie do narysowania kropki i ustawienia widoku mapy, zostają w pamięci telefonu, nie są zapisywane trwale ani wysyłane do KG PSP/u,
  ];
  for (const file of ["polityka-prywatnosci.html", "dane-i-prywatnosc.html"]) {
    const html = await page(file);
    for (const pattern of naZywo) assert.match(html, pattern, `${file}: ${pattern}`);
    assert.doesNotMatch(html, /podąż|północ|kolejnych okolic|jak w nawigacji/u, `${file}: zdania zakresu B`);
  }
  const policy = await page("polityka-prywatnosci.html");
  assert.match(policy, /Od wersji 1\.1\.15 dotyczy to także pozycji kropki odczytywanej na bieżąco przy otwartej Mapie/u);
  assert.doesNotMatch(policy, /w trakcie podążania/u);
  const summary = await page("dane-i-prywatnosc.html");
  assert.match(summary, /W wersjach 1\.1\.13–1\.1\.14 po udanym użyciu przycisku „Pokaż moją pozycję” aplikacja rysowała kropkę w miejscu pomiaru/u);
  assert.match(summary, /Aplikacja nie wysyła pozycji znacznika ani kropki do KG PSP/u);
  assert.match(summary, /Od wersji 1\.1\.15 tak samo traktuje odczyty na bieżąco: współrzędne służą wyłącznie do narysowania kropki i ustawienia widoku mapy, zostają w pamięci telefonu, nie są zapisywane trwale ani wysyłane do KG PSP\./u);
  const help = await page("pomoc.html");
  for (const pattern of [
    /Od wersji 1\.1\.15 kropka Twojej pozycji jest widoczna na Mapie bez dotykania przycisku, gdy masz zgodę na lokalizację, zakładka Mapa jest otwarta i aplikacja jest aktywna/u,
    /Kropka pojawia się po pierwszym poprawnym odczycie położenia i przesuwa się razem z Tobą/u,
    /odczyt z błędem większym niż 3 km lub starszy niż minuta jej nie przesuwa, a odczyt spoza Polski albo nieudany odczyt ją zdejmuje/u,
    /Działa na iPhonie bez podkładu i w mapie zapisanej w telefonie oraz na Androidzie od wersji 11; na iPhonie z podkładem Map Apple znacznik rysuje system, a na Androidzie 7–10 kropki nie ma/u,
    /Położenie na Mapie jest odczytywane tylko przy otwartej zakładce Mapa i aktywnej aplikacji/u,
    /Odczyt kończy się po wyjściu z Mapy, przejściu aplikacji do tła, zasłonięciu aplikacji oknem systemowym, cofnięciu zgody, zmianie podkładu albo nieudanym odczycie/u,
    /Funkcja „Tu, gdzie jesteś” mierzy położenie niezależnie od otwartej Mapy: przy starcie aplikacji i każdym powrocie do niej/u,
    /Aplikacja nie zapisuje tych współrzędnych trwale i nie wysyła ich do KG PSP/u,
    /Na iPhonie z podkładem Map Apple systemowe usługi Apple przetwarzają położenie i dane okolicy według własnych zasad \(wyżej\)/u,
  ]) {
    assert.match(help, pattern);
  }
  assert.doesNotMatch(help, /podąż|jak w nawigacji|północ|wyróżniony/u);
  const security = await page("bezpieczenstwo.html");
  for (const pattern of [
    /Od wersji 1\.1\.15 na iPhonie bez podkładu i w mapie zapisanej w telefonie oraz na Androidzie od wersji 11 kropka pozycji jest widoczna bez dotykania przycisku po pierwszym poprawnym odczycie i przesuwa się na żywo przy otwartej Mapie, gdy masz zgodę na lokalizację i aplikacja jest aktywna; na Androidzie 7–10 kropki nie ma/u,
    /Odczyt położenia na bieżąco kończy się po wyjściu z Mapy, przejściu aplikacji do tła, zasłonięciu aplikacji oknem systemowym, cofnięciu zgody, zmianie podkładu albo nieudanym odczycie/u,
    /Współrzędne z przycisku i z odczytu na bieżąco służą wyłącznie do ustawienia widoku mapy i narysowania kropki; nie są zapisywane trwale ani wysyłane do KG PSP/u,
  ]) {
    assert.match(security, pattern);
  }
  assert.doesNotMatch(security, /podąż|północ|kolejnych okolic/u);
});
