const CACHE_NAME = 'project-showdown-v1'

const PRECACHE_URLS = [
  "/",
  "/assets/anton-latin-400-normal-AUNGEG_V.woff",
  "/assets/anton-latin-400-normal-Byf51wtH.woff2",
  "/assets/anton-latin-ext-400-normal-BMODBQc6.woff",
  "/assets/anton-latin-ext-400-normal-SyiqE2Jt.woff2",
  "/assets/anton-vietnamese-400-normal-2FfR1wHA.woff",
  "/assets/anton-vietnamese-400-normal-CkBxLiRJ.woff2",
  "/assets/barlow-condensed-latin-600-normal-BFJEwTuo.woff",
  "/assets/barlow-condensed-latin-600-normal-DepVgxBB.woff2",
  "/assets/barlow-condensed-latin-700-normal-Dmwat-ge.woff",
  "/assets/barlow-condensed-latin-700-normal-v1xN8_Wq.woff2",
  "/assets/barlow-condensed-latin-800-normal-BKzMuPgK.woff2",
  "/assets/barlow-condensed-latin-800-normal-e9GbPXiK.woff",
  "/assets/barlow-condensed-latin-ext-600-normal-18ESti3H.woff2",
  "/assets/barlow-condensed-latin-ext-600-normal-Clv9cIcR.woff",
  "/assets/barlow-condensed-latin-ext-700-normal-BIHFfxf0.woff",
  "/assets/barlow-condensed-latin-ext-700-normal-CwuXbfVR.woff2",
  "/assets/barlow-condensed-latin-ext-800-normal-DGNyg4u8.woff2",
  "/assets/barlow-condensed-latin-ext-800-normal-gY_0Gifi.woff",
  "/assets/barlow-condensed-vietnamese-600-normal-A5AYRdjN.woff2",
  "/assets/barlow-condensed-vietnamese-600-normal-CNlPk46_.woff",
  "/assets/barlow-condensed-vietnamese-700-normal-DYeBwlKR.woff2",
  "/assets/barlow-condensed-vietnamese-700-normal-DhIzd8Tb.woff",
  "/assets/barlow-condensed-vietnamese-800-normal-BZxKbt5V.woff",
  "/assets/barlow-condensed-vietnamese-800-normal-CpjukuLw.woff2",
  "/assets/icon-192.png",
  "/assets/icon-512.png",
  "/assets/icons-CHxD4lD4.js",
  "/assets/index-CeQkPx9Z.js",
  "/assets/index-DnMGWDXJ.css",
  "/assets/inter-cyrillic-400-normal-HOLc17fK.woff",
  "/assets/inter-cyrillic-400-normal-obahsSVq.woff2",
  "/assets/inter-cyrillic-500-normal-BasfLYem.woff2",
  "/assets/inter-cyrillic-500-normal-CxZf_p3X.woff",
  "/assets/inter-cyrillic-600-normal-4D_pXhcN.woff",
  "/assets/inter-cyrillic-600-normal-CWCymEST.woff2",
  "/assets/inter-cyrillic-700-normal-CjBOestx.woff2",
  "/assets/inter-cyrillic-700-normal-DrXBdSj3.woff",
  "/assets/inter-cyrillic-ext-400-normal-BQZuk6qB.woff2",
  "/assets/inter-cyrillic-ext-400-normal-DQukG94-.woff",
  "/assets/inter-cyrillic-ext-500-normal-B0yAr1jD.woff2",
  "/assets/inter-cyrillic-ext-500-normal-BmqWE9Dz.woff",
  "/assets/inter-cyrillic-ext-600-normal-Bcila6Z-.woff",
  "/assets/inter-cyrillic-ext-600-normal-Dfes3d0z.woff2",
  "/assets/inter-cyrillic-ext-700-normal-BjwYoWNd.woff2",
  "/assets/inter-cyrillic-ext-700-normal-LO58E6JB.woff",
  "/assets/inter-greek-400-normal-B4URO6DV.woff2",
  "/assets/inter-greek-400-normal-q2sYcFCs.woff",
  "/assets/inter-greek-500-normal-BIZE56-Y.woff2",
  "/assets/inter-greek-500-normal-Xzm54t5V.woff",
  "/assets/inter-greek-600-normal-BZpKdvQh.woff",
  "/assets/inter-greek-600-normal-plRanbMR.woff2",
  "/assets/inter-greek-700-normal-BUv2fZ6O.woff",
  "/assets/inter-greek-700-normal-C3JjAnD8.woff2",
  "/assets/inter-greek-ext-400-normal-DGGRlc-M.woff2",
  "/assets/inter-greek-ext-400-normal-KugGGMne.woff",
  "/assets/inter-greek-ext-500-normal-2j5mBUwD.woff",
  "/assets/inter-greek-ext-500-normal-C4iEst2y.woff2",
  "/assets/inter-greek-ext-600-normal-B8X0CLgF.woff",
  "/assets/inter-greek-ext-600-normal-DRtmH8MT.woff2",
  "/assets/inter-greek-ext-700-normal-BoQ6DsYi.woff",
  "/assets/inter-greek-ext-700-normal-qfdV9bQt.woff2",
  "/assets/inter-latin-400-normal-C38fXH4l.woff2",
  "/assets/inter-latin-400-normal-CyCys3Eg.woff",
  "/assets/inter-latin-500-normal-BL9OpVg8.woff",
  "/assets/inter-latin-500-normal-Cerq10X2.woff2",
  "/assets/inter-latin-600-normal-CiBQ2DWP.woff",
  "/assets/inter-latin-600-normal-LgqL8muc.woff2",
  "/assets/inter-latin-700-normal-BLAVimhd.woff",
  "/assets/inter-latin-700-normal-Yt3aPRUw.woff2",
  "/assets/inter-latin-ext-400-normal-77YHD8bZ.woff",
  "/assets/inter-latin-ext-400-normal-C1nco2VV.woff2",
  "/assets/inter-latin-ext-500-normal-BxGbmqWO.woff",
  "/assets/inter-latin-ext-500-normal-CV4jyFjo.woff2",
  "/assets/inter-latin-ext-600-normal-CIVaiw4L.woff",
  "/assets/inter-latin-ext-600-normal-D2bJ5OIk.woff2",
  "/assets/inter-latin-ext-700-normal-Ca8adRJv.woff2",
  "/assets/inter-latin-ext-700-normal-TidjK2hL.woff",
  "/assets/inter-vietnamese-400-normal-Bbgyi5SW.woff",
  "/assets/inter-vietnamese-400-normal-DMkecbls.woff2",
  "/assets/inter-vietnamese-500-normal-DOriooB6.woff2",
  "/assets/inter-vietnamese-500-normal-mJboJaSs.woff",
  "/assets/inter-vietnamese-600-normal-BuLX-rYi.woff",
  "/assets/inter-vietnamese-600-normal-Cc8MFFhd.woff2",
  "/assets/inter-vietnamese-700-normal-BZaoP0fm.woff",
  "/assets/inter-vietnamese-700-normal-DlLaEgI2.woff2",
  "/assets/jetbrains-mono-cyrillic-500-normal-DJqRU3vO.woff",
  "/assets/jetbrains-mono-cyrillic-500-normal-DmUKJPL_.woff2",
  "/assets/jetbrains-mono-cyrillic-700-normal-BWTpRfYl.woff2",
  "/assets/jetbrains-mono-cyrillic-700-normal-CEoEElIJ.woff",
  "/assets/jetbrains-mono-greek-500-normal-D7SFKleX.woff",
  "/assets/jetbrains-mono-greek-500-normal-JpySY46c.woff2",
  "/assets/jetbrains-mono-greek-700-normal-C6CZE3T8.woff2",
  "/assets/jetbrains-mono-greek-700-normal-DEigVDxa.woff",
  "/assets/jetbrains-mono-latin-500-normal-BWZEU5yA.woff2",
  "/assets/jetbrains-mono-latin-500-normal-CJOVTJB7.woff",
  "/assets/jetbrains-mono-latin-700-normal-BYuf6tUa.woff2",
  "/assets/jetbrains-mono-latin-700-normal-D3wTyLJW.woff",
  "/assets/jetbrains-mono-latin-ext-500-normal-Cut-4mMH.woff2",
  "/assets/jetbrains-mono-latin-ext-500-normal-ckzbgY84.woff",
  "/assets/jetbrains-mono-latin-ext-700-normal-CZipNAKV.woff2",
  "/assets/jetbrains-mono-latin-ext-700-normal-CxPITLHs.woff",
  "/assets/jetbrains-mono-vietnamese-500-normal-DNRqzVM1.woff",
  "/assets/jetbrains-mono-vietnamese-700-normal-BDLVIk2r.woff",
  "/assets/motion-DuEeX5PD.js",
  "/assets/powerhouse-emblem-dark.png",
  "/assets/powerhouse-stacked-red.png",
  "/assets/powerhouse-wordmark-red-CjnWNpL1.png",
  "/assets/powerhouse-wordmark-red.png",
  "/assets/rolldown-runtime-Dl_DZoUm.js",
  "/assets/space-grotesk-latin-500-normal-CNSSEhBt.woff",
  "/assets/space-grotesk-latin-500-normal-lFbtlQH6.woff2",
  "/assets/space-grotesk-latin-700-normal-CwsQ-cCU.woff",
  "/assets/space-grotesk-latin-700-normal-RjhwGPKo.woff2",
  "/assets/space-grotesk-latin-ext-500-normal-3dgZTiw9.woff",
  "/assets/space-grotesk-latin-ext-500-normal-DUe3BAxM.woff2",
  "/assets/space-grotesk-latin-ext-700-normal-BQnZhY3m.woff2",
  "/assets/space-grotesk-latin-ext-700-normal-HVCqSBdx.woff",
  "/assets/space-grotesk-vietnamese-500-normal-BTqKIpxg.woff",
  "/assets/space-grotesk-vietnamese-500-normal-BmEvtly_.woff2",
  "/assets/space-grotesk-vietnamese-700-normal-DMty7AZE.woff2",
  "/assets/space-grotesk-vietnamese-700-normal-Duxec5Rn.woff",
  "/favicon.ico",
  "/index.html",
  "/manifest.webmanifest",
  "/sounds/click.wav",
  "/sounds/correct.wav",
  "/sounds/intro.wav",
  "/sounds/lock.wav",
  "/sounds/reveal.wav",
  "/sounds/score.wav",
  "/sounds/steal.wav",
  "/sounds/suspense.wav",
  "/sounds/tick.wav",
  "/sounds/timeout.wav",
  "/sounds/winner.wav",
  "/sounds/wrong.wav"
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone()
          caches.open(CACHE_NAME).then((cache) => cache.put('/index.html', copy))
          return response
        })
        .catch(() => caches.match('/index.html', { ignoreSearch: true })),
    )
    return
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached
      return fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone()
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy))
        }
        return response
      })
    }),
  )
})
