(function () {
  "use strict";

  var playerApiPromise;

  function getYouTubeVideoId(value) {
    var url = new URL(value);
    var videoId = "";
    var match;

    if (url.protocol !== "https:" && url.protocol !== "http:") {
      throw new Error("Project video URLs must use HTTP or HTTPS: " + value);
    }

    if (url.hostname === "youtu.be") {
      videoId = url.pathname.split("/").filter(Boolean)[0] || "";
    } else if (
      url.hostname === "youtube.com" ||
      url.hostname === "www.youtube.com" ||
      url.hostname === "m.youtube.com" ||
      url.hostname === "youtube-nocookie.com" ||
      url.hostname === "www.youtube-nocookie.com"
    ) {
      videoId = url.searchParams.get("v") || "";
      if (!videoId) {
        match = url.pathname.match(/^\/(?:embed|shorts)\/([^/]+)/);
        videoId = match ? match[1] : "";
      }
    } else {
      throw new Error("Unsupported project video URL: " + value);
    }

    if (!/^[A-Za-z0-9_-]{11}$/.test(videoId)) {
      throw new Error("Invalid YouTube video ID in project URL: " + value);
    }

    return videoId;
  }

  function showFallback(frame, videoUrl, message) {
    var fallback = document.createElement("div");
    var text = document.createElement("p");

    fallback.className = "project-video-fallback";
    text.textContent = message;
    fallback.appendChild(text);

    if (videoUrl) {
      var link = document.createElement("a");
      link.href = videoUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Watch on YouTube";
      fallback.appendChild(link);
    }

    frame.replaceChildren(fallback);
  }

  function loadPlayerApi() {
    if (window.YT && window.YT.Player) {
      return Promise.resolve(window.YT);
    }

    if (playerApiPromise) {
      return playerApiPromise;
    }

    playerApiPromise = new Promise(function (resolve, reject) {
      window.onYouTubeIframeAPIReady = function () {
        resolve(window.YT);
      };

      var script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      script.onerror = function () {
        reject(new Error("The YouTube player API could not be loaded."));
      };
      document.head.appendChild(script);
    });

    return playerApiPromise;
  }

  function getPlayerErrorMessage(code) {
    if (code === 100) {
      return "This video is unavailable or may have been removed.";
    }
    if (code === 101 || code === 150) {
      return "The video owner does not allow this video to be embedded.";
    }
    if (code === 153) {
      return "YouTube could not verify this site's referrer. Open the site through localhost or GitHub Pages.";
    }
    return "This video could not be embedded.";
  }

  function setupVideoFrame(frame) {
    var videoUrl = frame.getAttribute("data-video-url").trim();
    var videoId;

    if (!videoUrl) {
      return;
    }

    try {
      videoId = getYouTubeVideoId(videoUrl);
    } catch (error) {
      console.error(error);
      showFallback(frame, "", "This YouTube URL is invalid.");
      return;
    }

    var button = document.createElement("button");
    var thumbnail = document.createElement("img");
    var playIcon = document.createElement("span");
    var videoTitle = frame.getAttribute("data-video-title");

    button.type = "button";
    button.className = "project-video-thumbnail";
    button.setAttribute("aria-label", "Load video: " + videoTitle);

    thumbnail.src =
      "https://img.youtube.com/vi/" + videoId + "/hqdefault.jpg";
    thumbnail.alt = "";
    thumbnail.loading = "lazy";
    thumbnail.onerror = function () {
      showFallback(frame, videoUrl, "The YouTube thumbnail is unavailable.");
    };

    playIcon.className = "project-video-play";
    playIcon.setAttribute("aria-hidden", "true");
    playIcon.textContent = "▶";

    button.appendChild(thumbnail);
    button.appendChild(playIcon);
    button.addEventListener("click", function () {
      var playerContainer = document.createElement("div");
      var fallbackTimer;

      if (
        window.location.protocol !== "http:" &&
        window.location.protocol !== "https:"
      ) {
        showFallback(
          frame,
          videoUrl,
          "YouTube requires a site referrer. Preview this site through localhost or GitHub Pages."
        );
        return;
      }

      playerContainer.className = "project-video-player";
      frame.replaceChildren(playerContainer);

      fallbackTimer = window.setTimeout(function () {
        showFallback(
          frame,
          videoUrl,
          "The video player did not respond."
        );
      }, 20000);

      loadPlayerApi()
        .then(function (YT) {
          if (!frame.contains(playerContainer)) {
            return;
          }

          new YT.Player(playerContainer, {
            width: "100%",
            height: "100%",
            host: "https://www.youtube-nocookie.com",
            videoId: videoId,
            playerVars: {
              controls: 1,
              autoplay: 0,
              playsinline: 1,
              origin: window.location.origin
            },
            events: {
              onReady: function () {
                window.clearTimeout(fallbackTimer);
              },
              onError: function (event) {
                window.clearTimeout(fallbackTimer);
                console.error("YouTube player error:", event.data);
                showFallback(
                  frame,
                  videoUrl,
                  getPlayerErrorMessage(event.data)
                );
              }
            }
          });
        })
        .catch(function (error) {
          window.clearTimeout(fallbackTimer);
          console.error(error);
          showFallback(
            frame,
            videoUrl,
            "The YouTube player could not be loaded."
          );
        });
    });

    frame.replaceChildren(button);
  }

  var frames = document.querySelectorAll(".project-video-frame[data-video-url]");
  for (var i = 0; i < frames.length; i += 1) {
    setupVideoFrame(frames[i]);
  }
})();
