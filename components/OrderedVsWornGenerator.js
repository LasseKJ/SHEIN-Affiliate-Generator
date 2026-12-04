"use client";

import { useState } from "react";
import { ORDERED_VS_WORN_POST_COUNTS, createOrderedVsWornPromptFiles } from "../lib/orderedVsWornPrompts";
import { createOrderedVsWornZip } from "../lib/orderedVsWornZip";

function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function saveText(text, filename) {
  saveBlob(new Blob(["\uFEFF", text], { type: "text/plain;charset=utf-8" }), filename);
}

export default function OrderedVsWornGenerator() {
  const [postCount, setPostCount] = useState(1);
  const [presentation, setPresentation] = useState("model");
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const busy = loading || downloading;
  const promptFiles = posts.length ? createOrderedVsWornPromptFiles(posts) : null;

  async function downloadZip(selectedPosts) {
    setDownloading(true);
    setMessage("Collecting product reference images...");
    try {
      const blob = await createOrderedVsWornZip(selectedPosts, setMessage);
      saveBlob(blob, "SHEIN What I Ordered " + selectedPosts.length + " Posts.zip");
      setMessage("ZIP file downloaded, with product references, prompts, and master prompt.");
    } catch (downloadError) {
      setError("ZIP download failed, " + downloadError.message);
      setMessage("Your prompts are ready. Select DOWNLOAD ZIP to retry.");
    } finally {
      setDownloading(false);
    }
  }

  async function generate() {
    setLoading(true);
    setPosts([]);
    setError("");
    setMessage("Selecting active clothing items from Google Sheets...");
    try {
      const response = await fetch("/api/generateOrderedVsWorn", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postCount, presentation })
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || "Could not prepare the posts.");
      if (!Array.isArray(data.posts) || data.posts.length !== postCount) throw new Error("The requested number of posts could not be prepared.");
      setPosts(data.posts);
      await downloadZip(data.posts);
    } catch (generationError) {
      setError(generationError.message);
      setMessage("");
    } finally {
      setLoading(false);
    }
  }

  async function copyMasterPrompt() {
    try {
      await navigator.clipboard.writeText(promptFiles.master);
      setMessage("Master prompt copied.");
    } catch {
      setMessage("Could not copy automatically. Download the master prompt instead.");
    }
  }

  async function copyPrompt(prompt, label) {
    try {
      await navigator.clipboard.writeText(prompt);
      setMessage(label + " prompt copied.");
    } catch {
      setMessage("Could not copy automatically. Use the prompt in the ZIP file.");
    }
  }

  return (
    <section className="clothing-generator">
      <div className="clothing-hero">
        <div className="eyebrow">SHEIN TRY ON</div>
        <h1>What I ordered from <span>SHEIN</span></h1>
        <p>vs what it looks like on me. Generate a shopping page and outfit images from three products in Google Sheets.</p>

        <div className="clothing-video-count">
          <div className="selector-label">HOW MANY POSTS?</div>
          <div className="video-count-grid">
            {ORDERED_VS_WORN_POST_COUNTS.map((count) => (
              <button
                key={count}
                type="button"
                className={"video-count-button " + (postCount === count ? "selected" : "")}
                aria-pressed={postCount === count}
                disabled={busy}
                onClick={() => setPostCount(count)}
              >
                {count === 7 ? "Week" : count}
              </button>
            ))}
          </div>
        </div>

        <div className="clothing-category-section">
          <div className="clothing-category-label">RESULT STYLE</div>
          <div className="clothing-category-grid">
            <button type="button" className={"category-button " + (presentation === "model" ? "selected" : "")} aria-pressed={presentation === "model"} disabled={busy} onClick={() => setPresentation("model")}>AI MODEL</button>
            <button type="button" className={"category-button " + (presentation === "bed" ? "selected" : "")} aria-pressed={presentation === "bed"} disabled={busy} onClick={() => setPresentation("bed")}>BED FLATLAY</button>
          </div>
        </div>

        <button type="button" className="generate-button" onClick={generate} disabled={busy} style={{ marginTop: 28 }}>
          {busy ? "GENERATING..." : "GENERATE AND DOWNLOAD ZIP"}
        </button>
        {message && <div className="message" role="status"><span className="message-dot" />{message}</div>}
        {error && <div className="message" role="alert">{error}</div>}
      </div>

      {posts.length > 0 && (
        <section className="clothing-results">
          <div className="results-header">
            <div><div className="section-label">PRODUCTS AND PROMPTS</div><h2>Your generated set</h2></div>
            <div className="count"><strong>{posts.length}</strong>POSTS READY</div>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 12 }}>
            <button type="button" className="copy-button" onClick={() => downloadZip(posts)} disabled={busy}>
              {downloading ? "DOWNLOADING..." : "DOWNLOAD ZIP AGAIN"}
            </button>
            {promptFiles && <button type="button" className="copy-button" onClick={() => saveText(promptFiles.all, "PROMPTS.txt")} disabled={busy}>DOWNLOAD PROMPTS</button>}
            {promptFiles && <button type="button" className="copy-button" onClick={() => saveText(promptFiles.master, "MASTER PROMPT.txt")} disabled={busy}>DOWNLOAD MASTER PROMPT FOR CODEX GOAL</button>}
            {promptFiles && <button type="button" className="copy-button" onClick={copyMasterPrompt} disabled={busy}>COPY MASTER PROMPT</button>}
          </div>
          <div className="clothing-outfit-grid" style={{ marginTop: 18 }}>
            {posts.map((post) => (
              <article className="clothing-result-card" key={post.postNumber}>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 12, padding: 12 }}>
                  {post.products.map((product, index) => (
                    <div key={product.code} style={{ flex: "1 1 28%", minWidth: 150 }}>
                      <img src={product.imageUrl} alt={product.name} style={{ width: "100%", height: 190, objectFit: "contain", background: "#f7f8f6", borderRadius: 12 }} />
                      <div className="clothing-product-info">
                        <div className="clothing-info-label">ITEM {index + 1}</div>
                        <div className="clothing-category-name">{product.name}</div>
                        <div className="clothing-info-grid"><div><span>PRODUCT CODE</span><strong>{product.code}</strong></div></div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="clothing-product-info">
                  <div className="clothing-info-label">POST {post.postNumber}</div>
                  <div className="clothing-info-grid">
                    <div><span>PRODUCTS</span><strong>3 different items</strong></div>
                    <div><span>IMAGES</span><strong>7 images</strong></div>
                  </div>
                  <div className="section-label" style={{ marginTop: 18 }}>QUICK COPY</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {post.images.map((image) => (
                      <button type="button" className="copy-button" key={image.folder} onClick={() => copyPrompt(image.prompt, image.folder)}>{image.folder} PROMPT</button>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </section>
  );
}
