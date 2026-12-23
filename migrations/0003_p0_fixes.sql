-- Idempotent P0 migration for already-provisioned D1 database (mytozije-db)
-- Fixes duplicate Rojas slug, switches video URLs to R2 proxy, seeds gallery photos, news and default settings.

INSERT OR IGNORE INTO listings (type, slug, name, category_tag_sk, category_tag_en, short_desc_sk, short_desc_en, description_sk, description_en, phone, email, website, instagram, facebook, opening_hours_sk, opening_hours_en, cover_image_url, lat, lng, featured, status, sort_order) VALUES
  ('gastro', 'penzion-rojas-restauracia', 'Penzión Rojas – Reštaurácia', 'Domáca kuchyňa', 'Home-style dining', 'Široká ponuka jedál domácej kuchyne 300 m od zjazdovky SKI Mýto.', 'Hearty traditional Slovak home cooking 300 m from SKI Mýto.', 'Poctivá domáca kuchyňa v príjemnom rodinnom prostredí na južnej strane Nízkych Tatier.', 'Generous home-cooked Slovak meals served in a welcoming family setting beneath the slopes.', '+421 48 619 5228, +421 907 601 943', 'info@rojas.sk', 'https://rojas.sk/', NULL, NULL, NULL, NULL, '/images/gastro-coffee.webp', 48.8505, 19.6391, 1, 'published', 40);

UPDATE media_items
SET url = '/api/media/videos/VID_20261020_140555_144.mp4'
WHERE url = 'https://mytozije.sk/data/uploads/VID_20261020_140555_144.mp4';

UPDATE media_items
SET url = '/api/media/videos/VID_20261021_123541_799.mp4'
WHERE url = 'https://mytozije.sk/data/uploads/VID_20261021_123541_799.mp4';

INSERT INTO media_items (type, title_sk, title_en, event_slug, url, poster_url, alt_sk, alt_en, sort_order)
SELECT 'photo', 'Panoráma Mýta pod Ďumbierom', 'Mýto pod Ďumbierom panorama', NULL, '/images/hero-myto.webp', NULL, 'Zlatá hodinka nad obcou Mýto pod Ďumbierom a hrebeňom Nízkych Tatier', 'Golden hour over Mýto pod Ďumbierom beneath the Low Tatras ridge', 30
WHERE NOT EXISTS (SELECT 1 FROM media_items WHERE url = '/images/hero-myto.webp');

INSERT INTO media_items (type, title_sk, title_en, event_slug, url, poster_url, alt_sk, alt_en, sort_order)
SELECT 'photo', 'Komunitný večer pod svetielkami', 'Community evening under string lights', 'mytnanska-puncova-mila-2026', '/images/events-community.webp', NULL, 'Zimné stretnutie obyvateľov a hostí na punči pod Nízkymi Tatrami', 'Winter village gathering with warm mulled punch beneath the Low Tatras', 40
WHERE NOT EXISTS (SELECT 1 FROM media_items WHERE url = '/images/events-community.webp');

INSERT INTO media_items (type, title_sk, title_en, event_slug, url, poster_url, alt_sk, alt_en, sort_order)
SELECT 'photo', 'Horské ubytovanie v lese', 'Alpine stay surrounded by spruces', NULL, '/images/accommodation-tatras.webp', NULL, 'Moderná horská chata obklopená smrekmi v Nízkych Tatrách pri východe slnka', 'Modern timber mountain chalet framed by Low Tatras spruces at sunrise', 50
WHERE NOT EXISTS (SELECT 1 FROM media_items WHERE url = '/images/accommodation-tatras.webp');

INSERT INTO media_items (type, title_sk, title_en, event_slug, url, poster_url, alt_sk, alt_en, sort_order)
SELECT 'photo', 'Výberová káva a domáci koláč', 'Specialty coffee & homemade cake', NULL, '/images/gastro-coffee.webp', NULL, 'Káva s latte art a domáci slivkový koláč s výhľadom na Nízke Tatry', 'Latte art coffee and homemade plum cake overlooking the Low Tatras', 60
WHERE NOT EXISTS (SELECT 1 FROM media_items WHERE url = '/images/gastro-coffee.webp');

INSERT INTO media_items (type, title_sk, title_en, event_slug, url, poster_url, alt_sk, alt_en, sort_order)
SELECT 'photo', 'Zjazdovka a lesné traily', 'Ski slopes & alpine forest trails', NULL, '/images/services-ski-bike.webp', NULL, 'Slnečná lyžiarska trať v Nízkych Tatrách obklopená smrekovým lesom', 'Sunny groomed ski run framed by Low Tatras spruce forest', 70
WHERE NOT EXISTS (SELECT 1 FROM media_items WHERE url = '/images/services-ski-bike.webp');

INSERT OR IGNORE INTO news_items (slug, source, title_sk, title_en, excerpt_sk, excerpt_en, body_sk, body_en, cover_image_url, attachment_url, published_at, status) VALUES
  ('divadelne-predstavenie-o-sviniach-a-ludoch', 'obec_sync', 'Divadelné predstavenie „O sviniach a ľuďoch“', 'Theatre performance “Of Pigs and Men”', 'Satirické podobenstvo pre dospelých o ľudskej povahe a nadhľade v kultúrnom dome v Mýte pod Ďumbierom.', 'A satirical stage play for adults hosted at the Cultural House in Mýto pod Ďumbierom.', 'Pozývame všetkých milovníkov divadla na večerné satirické predstavenie pre dospelých „O sviniach a ľuďoch“. Aktuálne časy a vstupné zverejňuje obec Mýto pod Ďumbierom na svojej úradnej tabuli.', 'Theatre fans are warmly invited to the evening satirical performance “Of Pigs and Men” for adults. Exact showtimes and tickets are published on the municipal board of Mýto pod Ďumbierom.', '/images/events-community.webp', NULL, '2026-12-15', 'published'),
  ('zapalenie-tretej-adventnej-sviece', 'obec_sync', 'Zapálenie tretej adventnej sviece', 'Lighting of the third Advent candle', 'Komunitné adventné stretnutie pri obecnom venci v parku pod Obecným úradom.', 'Community Advent gathering around the village wreath in the park beside the Municipal Office.', 'Predvianočný čas v Mýte pod Ďumbierom patrí spoločným stretnutiam pri adventnom venci. Zapálenie tretej adventnej sviece sprevádza teplý čaj a vianočné koledy.', 'Pre-Christmas weeks in Mýto pod Ďumbierom bring neighbours together at the village wreath for warm tea, carols and the lighting of the third Advent candle.', '/images/hero-myto.webp', NULL, '2026-12-11', 'published'),
  ('cestovny-poriadok-ski-bus-2026-2027', 'obec_sync', 'Cestovný poriadok SKI BUS 2026/2027', 'SKI BUS timetable 2026/2027', 'Sezónne spojenie pre lyžiarov a návštevníkov medzi obcou Mýto pod Ďumbierom a lyžiarskymi strediskami.', 'Seasonal winter shuttle connecting Mýto pod Ďumbierom with nearby Low Tatras ski resorts.', 'Počas zimnej lyžiarskej sezóny 2026/2027 premáva regiónom Horehronie a Nízke Tatry sezónny skibus. Aktuálne odchody zastávok sú dostupné priamo v pôvodnom PDF dokumente obce.', 'Throughout the 2026/2027 winter season, regional ski buses link Horehronie villages with nearby ski slopes. View the latest departure timetable in the municipal schedule.', '/images/services-ski-bike.webp', 'https://mytopoddumbierom.sk/', '2026-12-08', 'published'),
  ('adventny-koncert-v-kd-myto', 'obec_sync', 'Adventný koncert v kultúrnom dome', 'Advent concert at the Cultural House', 'Koncert 12. 12. 2026 od 15:00 v sále KD v Mýte pod Ďumbierom s účinkovaním miestnych žiakov.', 'Festive afternoon concert held on 12 December 2026 from 15:00 featuring local school performers.', 'Adventný koncert sa uskutočnil 12. 12. 2026 od 15:00 v sále Kultúrneho domu v Mýte pod Ďumbierom za účinkovania žiakov a hostí z obce.', 'The annual Advent concert took place on 12 December 2026 from 15:00 inside the Cultural House hall with performances by local students and village guests.', '/images/events-community.webp', NULL, '2026-12-07', 'published'),
  ('rozsvietenie-druhej-adventnej-sviece-a-mikulas', 'obec_sync', 'Rozsvietenie 2. adventnej sviece a stromčeka s Mikulášom', 'Second Advent candle & St. Nicholas tree lighting', 'Stretnutie 6. decembra v parku pod obecným úradom pre deti aj rodičov z Mýta a okolia.', 'A festive 6 December gathering with St. Nicholas in the park below the Municipal Office.', 'V parku pod obecným úradom sa 6. decembra rozsvietil vianočný stromček spolu s druhou adventnou sviecou za prítomnosti Mikuláša.', 'Children and parents gathered in the park on 6 December for the lighting of the village Christmas tree, the second Advent candle and a visit from St. Nicholas.', '/images/hero-myto.webp', NULL, '2026-12-04', 'published'),
  ('zber-papiera-a-obecne-oznamy-jesen', 'obec_sync', 'Jesenný zber papiera a komunálne oznamy', 'Autumn recycling & village notices', 'Pripomienka zberu papiera výmenným spôsobom a pravidelného odpočtu vodomerov v obci.', 'Summary of seasonal paper recycling exchanges and water meter readings in the municipality.', 'Všetky pravidelné obecné oznamy o odpadoch, odpočtoch vodomerov a preventívnych upozorneniach polície pravidelne zhrňujeme v sekcii Aktuality.', 'Regular municipal updates covering recycling, utility readings and public safety notices are collected cleanly in our News section.', '/images/accommodation-tatras.webp', NULL, '2026-11-05', 'published');

INSERT OR IGNORE INTO site_settings (key, value_json) VALUES
  ('public_settings', '{"email":"info@mytozije.sk","phones":["+421 903 035 795","+421 917 554 499"],"instagramUrl":"https://www.instagram.com/mytozije/","facebookUrl":"https://www.facebook.com/profile.php?id=61583698633043","legalName":"","legalAddress":"","legalIco":"","legalRegNo":""}');
