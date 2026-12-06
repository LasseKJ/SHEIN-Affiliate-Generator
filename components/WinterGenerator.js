"use client";

import { useState } from "react";
import ChatGPTExport from "./ChatGPTExport";
import { createChatGPTZip } from "../lib/chatGPTExport";
import { MAX_WINTER_POST_COUNT } from "../lib/winterConfig";

const IMAGE_NUMBERS = [1, 2, 3, 4, 5];
const promptColumnLabel = number => ["FORSIDE", "OUTFIT 1", "KODER 1", "OUTFIT 2", "KODER 2"][number - 1];

export default function WinterGenerator() {
  const [loading, setLoading] =
    useState(false);

  const [message, setMessage] =
    useState("");

  const [postCount, setPostCount] =
    useState("1");

  const [videos, setVideos] =
    useState([]);

  function promptLabel(
    videoNumber,
    imageNumber
  ) {
    return `PROMPT V${videoNumber}-${imageNumber}`;
  }

  function getPrompt(
    video,
    imageNumber
  ) {
    return (
      video?.prompts?.[
        imageNumber - 1
      ] || ""
    );
  }

  async function copyPrompt(
    prompt,
    label
  ) {
    try {
      await navigator.clipboard.writeText(
        prompt
      );

      setMessage(
        `${label} copied to clipboard.`
      );
    } catch {
      setMessage(
        "Could not copy the prompt automatically."
      );
    }
  }

  async function generate() {
    const requestedPostCount = Number(postCount);
    if (!Number.isInteger(requestedPostCount) || requestedPostCount < 1 || requestedPostCount > MAX_WINTER_POST_COUNT) {
      setMessage(`Enter a whole number from 1 to ${MAX_WINTER_POST_COUNT}.`);
      return;
    }

    setLoading(true);
    setVideos([]);

    setMessage(
      `Selecting products for ${requestedPostCount} Winter post${requestedPostCount === 1 ? "" : "s"}...`
    );

    try {
      const response =
        await fetch(
          "/api/generate-winter",
          {
            method: "POST",
            headers: {
              "Content-Type":
                "application/json"
            },
            body: JSON.stringify({
              category: "Winter",
              postCount: requestedPostCount
            })
          }
        );

      const responseText =
        await response.text();

      let data;

      try {
        data =
          JSON.parse(
            responseText
          );
      } catch {
        throw new Error(
          `API returnerede ikke gyldig JSON. Status: ${response.status}.`
        );
      }

      if (!response.ok) {
        throw new Error(
          data.error ||
          "Der opstod en fejl."
        );
      }

      if (
        !data.success ||
        !Array.isArray(data.videos) ||
        data.videos.length !== requestedPostCount
      ) {
        throw new Error(
          "The generator did not create the selected number of posts."
        );
      }

      setVideos(data.videos);

      const zipBlob = await createChatGPTZip("winter", data.videos, setMessage, {
        newUserSlideUrl: data.newUserSlideTemplate?.imageUrl
      });

      const url =
        URL.createObjectURL(
          zipBlob
        );

      const link =
        document.createElement(
          "a"
        );

      link.href = url;
      link.download =
        `winter-outfits-${requestedPostCount}-posts.zip`;
      link.style.display =
        "none";

      document.body.appendChild(
        link
      );

      link.click();
      link.remove();

      setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 1000);

      setMessage(
        `Complete, ${requestedPostCount} Winter post${requestedPostCount === 1 ? "" : "s"}: ${requestedPostCount * 5} prompts generated, with the NewUserSlide as the last image in every post.`
      );
    } catch (error) {
      console.error(
        "Winter generate error:",
        error
      );

      setMessage(
        `Error, ${error.message}`
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="clothing-generator">
      <div className="clothing-hero">
        <div className="eyebrow">
          AUTUMN
        </div>

        <h1>
          Create
          <span> Winter Looks.</span>
        </h1>


        <div className="clothing-video-count">
          <div className="selector-label">
            HOW MANY POSTS?
          </div>

          <div className="winter-post-count-field">
            <input
              id="winter-post-count"
              className="winter-post-count-input"
              type="number"
              inputMode="numeric"
              min={1}
              max={MAX_WINTER_POST_COUNT}
              step={1}
              value={postCount}
              onChange={(event) => setPostCount(event.target.value)}
              disabled={loading}
              aria-label="Number of posts"
            />
            <span className="winter-post-count-suffix">POSTS</span>
          </div>

          <div className="winter-post-count-hint">
            Choose 1–{MAX_WINTER_POST_COUNT} posts
          </div>
        </div>

        <button
          className={`generate-button ${loading ? "loading" : ""}`}
          onClick={generate}
          disabled={loading}
        >
          <span>
            {loading
              ? "GENERATING..."
              : `GENERATE ${postCount} POST${postCount === 1 ? "" : "S"}`}
          </span>

          <span className="button-arrow">
            →
          </span>
        </button>

        {message && (
          <div className="message">
            <span className="message-dot" />
            {message}
          </div>
        )}
      </div>

      <ChatGPTExport category="winter" videos={videos} disabled={loading} />

      {videos.length > 0 && (
        <section className="clothing-results">
          <div className="results-header">
            <div>
              <div className="section-label">
                GENERATED CONTENT
              </div>

              <h2>
                Your Winter prompts
              </h2>
            </div>

            <div className="count">
              <strong>
                {videos.length * 5}
              </strong>
              PROMPTS READY
            </div>
          </div>

          <div className="section-label">
            QUICK COPY
          </div>

          <div className="clothing-quick-copy-table">
            <div className="clothing-quick-copy-header">
              <div>VIDEO</div>
              {IMAGE_NUMBERS.map(
                (imageNumber) => (
                  <div key={imageNumber}>
                    {promptColumnLabel(imageNumber)}
                  </div>
                )
              )}
            </div>

            {videos.map((video) => (
              <div
                className="clothing-quick-copy-row"
                key={video.videoNumber}
              >
                <div className="clothing-quick-copy-video">
                  VIDEO {video.videoNumber}
                </div>

                {IMAGE_NUMBERS.map(
                  (imageNumber) => {
                    const label =
                      promptLabel(
                        video.videoNumber,
                        imageNumber
                      );

                    return (
                      <button
                        key={imageNumber}
                        className="quick-copy-button"
                        onClick={() =>
                          copyPrompt(
                            getPrompt(
                              video,
                              imageNumber
                            ),
                            label
                          )
                        }
                      >
                        <span>
                          {label}
                        </span>

                        <span className="copy-icon">
                          ⧉
                        </span>
                      </button>
                    );
                  }
                )}
              </div>
            ))}
          </div>

          <div className="section-label">
            PROMPTS
          </div>

          <div className="clothing-prompt-table">
            <div className="clothing-prompt-header">
              <div>VIDEO</div>
              {IMAGE_NUMBERS.map(
                (imageNumber) => (
                  <div key={imageNumber}>
                    {promptColumnLabel(imageNumber)}
                  </div>
                )
              )}
            </div>

            {videos.map((video) => (
              <div
                className="clothing-prompt-row"
                key={video.videoNumber}
              >
                <div className="clothing-prompt-video-name">
                  VIDEO {video.videoNumber}
                </div>

                {IMAGE_NUMBERS.map(
                  (imageNumber) => {
                    const label =
                      promptLabel(
                        video.videoNumber,
                        imageNumber
                      );

                    const prompt =
                      getPrompt(
                        video,
                        imageNumber
                      );

                    return (
                      <article
                        className="clothing-prompt-card"
                        key={imageNumber}
                      >
                        <div className="clothing-prompt-card-top">
                          <span>
                            {promptColumnLabel(imageNumber)}
                          </span>

                          <strong>
                            V
                            {video.videoNumber}
                            -
                            {imageNumber}
                          </strong>
                        </div>

                        <button
                          className="copy-button"
                          onClick={() =>
                            copyPrompt(
                              prompt,
                              label
                            )
                          }
                        >
                          <span>
                            {label}
                          </span>

                          <span className="copy-icon">
                            ⧉
                          </span>
                        </button>

                        <div className="prompt-wrapper">
                          <textarea
                            value={prompt}
                            readOnly
                          />
                        </div>
                      </article>
                    );
                  }
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </section>
  );
}
