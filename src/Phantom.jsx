import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Link,
  Route,
  Routes,
  useNavigate,
  useParams,
  useSearchParams,
  useLocation,
} from "react-router-dom";
const topics = [
  "For you",
  "Design",
  "Technology",
  "Music",
  "Film",
  "Science",
  "Travel",
  "Architecture",
  "Cooking",
];
const queries = {
  "For you": "creative documentaries",
  Design: "design process",
  Technology: "technology explained",
  Music: "live music sessions",
  Film: "filmmaking documentary",
  Science: "science explained",
  Travel: "travel documentary",
  Architecture: "architecture design",
  Cooking: "cooking techniques",
};
const validVideo = (value) => /^[a-zA-Z0-9_-]{11}$/.test(value || "");
const validChannel = (value) => /^UC[a-zA-Z0-9_-]{22}$/.test(value || "");
function useLibrary(resource, params) {
  const key = JSON.stringify(params);
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ loading: true, items: [], error: "" });
  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort("timeout"), 15000);
    setState({ loading: true, items: [], error: "" });
    const load = async () => {
      try {
        const response = await fetch(
          "/api/youtube?" +
            new URLSearchParams({ resource, ...JSON.parse(key) }),
          { signal: controller.signal },
        );
        const body = await response.json();
        if (!response.ok || !Array.isArray(body.items))
          throw new Error(
            "The video library is unavailable right now. Please try again.",
          );
        if (!controller.signal.aborted)
          setState({ loading: false, items: body.items, error: "" });
      } catch (error) {
        if (
          !controller.signal.aborted ||
          controller.signal.reason === "timeout"
        )
          setState({
            loading: false,
            items: [],
            error:
              error.message ===
              "The video library is unavailable right now. Please try again."
                ? error.message
                : "We could not reach the video library. Check your connection and try again.",
          });
      }
    };
    load();
    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [resource, key, attempt]);
  return { ...state, retry: () => setAttempt((value) => value + 1) };
}
function Search({ large = false }) {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  return (
    <form
      className={"search " + (large ? "search-large" : "")}
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        const trimmed = query.trim();
        if (trimmed) {
          navigate("/search/" + encodeURIComponent(trimmed));
          setQuery("");
        }
      }}
    >
      <label className="sr-only" htmlFor={large ? "hero-query" : "nav-query"}>
        Search videos
      </label>
      <input
        id={large ? "hero-query" : "nav-query"}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        maxLength={150}
        placeholder={large ? "Follow your curiosity…" : "Search videos…"}
        type="search"
        required
      />
      <button aria-label="Search videos" type="submit">
        {large ? "Find a video" : "Search"} <span aria-hidden="true">↗</span>
      </button>
    </form>
  );
}
function Header() {
  return (
    <header className="header">
      <Link to="/" className="wordmark" aria-label="Phantom Media home">
        <span className="brand-mark" aria-hidden="true">
          p
        </span>
        phantom<span className="wordmark-media">media</span>
        <span className="brand-dot">.</span>
      </Link>
      <div className="header-right">
        <Search />
        <a
          className="author"
          href="https://www.saifm.pro"
          target="_blank"
          rel="noopener noreferrer"
        >
          By Saif ↗
        </a>
      </div>
    </header>
  );
}
function Footer() {
  return (
    <footer className="footer">
      <Link to="/">
        phantom media<span>.</span>
      </Link>
      <p>A video discovery project by Saif Mahammed.</p>
      <a
        href="https://www.youtube.com"
        target="_blank"
        rel="noopener noreferrer"
      >
        Videos on YouTube ↗
      </a>
    </footer>
  );
}
function Artwork() {
  return (
    <div className="hero-art" aria-hidden="true">
      <div className="art-grid" />
      <div className="art-orbit orbit-one" />
      <div className="art-orbit orbit-two" />
      <div className="play-object">
        <span />
      </div>
      <div className="art-caption">
        <span>Curiosity in motion.</span>
        <span>Picture / Sound / Ideas</span>
      </div>
      <span className="art-coordinate">A different point of view.</span>
      <div className="art-bars">
        {Array.from({ length: 24 }, (_, i) => (
          <i key={i} style={{ "--bar": (i % 7) + 1 }} />
        ))}
      </div>
    </div>
  );
}
function Notice({ state, noun = "videos" }) {
  if (state.loading)
    return (
      <div
        className="loading-grid"
        aria-busy="true"
        role="status"
        aria-label="Loading videos"
      >
        {[0, 1, 2].map((i) => (
          <div className="skeleton" key={i}>
            <div />
            <span />
            <span />
          </div>
        ))}
      </div>
    );
  if (state.error)
    return (
      <div className="notice" role="status">
        <span className="notice-symbol" aria-hidden="true">
          ↻
        </span>
        <h2>A brief intermission.</h2>
        <p>{state.error}</p>
        <button className="button" onClick={state.retry}>
          Try again ↗
        </button>
      </div>
    );
  if (!state.items.length)
    return (
      <div className="notice" role="status">
        <h2>No {noun} here yet.</h2>
        <p>Try another search or explore a different topic.</p>
        <Link className="button" to="/">
          Explore videos ↗
        </Link>
      </div>
    );
  return null;
}
function thumbnail(snippet) {
  const url =
    snippet?.thumbnails?.high?.url ||
    snippet?.thumbnails?.medium?.url ||
    snippet?.thumbnails?.default?.url;
  try {
    return new URL(url).protocol === "https:" ? url : undefined;
  } catch {
    return undefined;
  }
}
function VideoCard({ item }) {
  const id = typeof item.id === "string" ? item.id : item.id?.videoId;
  if (!validVideo(id) || !item.snippet) return null;
  const snippet = item.snippet;
  const image = thumbnail(snippet);
  const published = new Date(snippet.publishedAt);
  return (
    <article className="video-card">
      <Link
        className="thumbnail"
        to={"/video/" + id}
        aria-label={"Watch " + snippet.title}
      >
        {image ? (
          <img
            src={image}
            alt=""
            loading="lazy"
            onError={(event) => {
              event.currentTarget.style.display = "none";
            }}
          />
        ) : null}
        <span className="thumbnail-fallback" aria-hidden="true">
          ▶
        </span>
        <span className="watch-indicator" aria-hidden="true">
          Watch ↗
        </span>
      </Link>
      <div className="card-copy">
        <p className="card-meta">
          {!Number.isNaN(published.valueOf())
            ? published.toLocaleDateString("en", {
                month: "short",
                year: "numeric",
              })
            : "Video"}
        </p>
        <h3>
          <Link to={"/video/" + id}>{snippet.title || "Untitled video"}</Link>
        </h3>
        {validChannel(snippet.channelId) ? (
          <Link className="channel-link" to={"/channel/" + snippet.channelId}>
            {snippet.channelTitle || "View channel"} ↗
          </Link>
        ) : (
          <p className="channel-link">{snippet.channelTitle || "YouTube"}</p>
        )}
      </div>
    </article>
  );
}
function VideoGrid({ items }) {
  return (
    <div className="video-grid">
      {items.map((item, index) => (
        <VideoCard
          item={item}
          key={
            (typeof item.id === "string" ? item.id : item.id?.videoId) || index
          }
        />
      ))}
    </div>
  );
}
function Home() {
  const [params, setParams] = useSearchParams();
  const topic = topics.includes(params.get("topic"))
    ? params.get("topic")
    : "For you";
  const state = useLibrary("search", { q: queries[topic] });
  return (
    <main id="main">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">
            <i /> An open window to interesting things
          </p>
          <h1>
            Worth your
            <br />
            <span>attention.</span>
          </h1>
          <p className="intro">
            Big ideas. Small discoveries. Find a video that takes you somewhere
            new.
          </p>
          <Search large />
          <div className="hero-bottom">
            <span>
              Less looking.
              <br />
              More discovering.
            </span>
            <a href="#explore">
              Explore the collection <span>↓</span>
            </a>
          </div>
        </div>
        <Artwork />
      </section>
      <section id="explore" className="collection">
        <div className="section-heading">
          <div>
            <p className="eyebrow">A little room for curiosity</p>
            <h2>Find your next rabbit hole.</h2>
          </div>
          <span className="collection-note">
            Choose a topic. See where it leads.
          </span>
        </div>
        <div className="topic-list" aria-label="Video topics">
          {topics.map((value) => (
            <button
              key={value}
              aria-pressed={topic === value}
              onClick={() =>
                setParams(value === "For you" ? {} : { topic: value }, {
                  preventScrollReset: true,
                })
              }
            >
              {value}
              {value === topic && <span aria-hidden="true"> ↗</span>}
            </button>
          ))}
        </div>
        <div className="collection-title">
          <h3>{topic === "For you" ? "A starting point" : topic}</h3>
          <span>Powered by YouTube video data</span>
        </div>
        <Notice state={state} />
        {!state.loading && !state.error && <VideoGrid items={state.items} />}
      </section>
      <section className="closing">
        <span>Stay curious.</span>
        <p>
          The next good idea
          <br />
          might be one play away.
        </p>
        <Link to="/search/creative%20process">Find a fresh perspective ↗</Link>
      </section>
    </main>
  );
}
function SearchPage() {
  const { searchTerm } = useParams();
  const state = useLibrary("search", { q: searchTerm });
  return (
    <main id="main" className="detail-page">
      <Link className="back" to="/">
        ← Back to exploring
      </Link>
      <p className="eyebrow">Following your curiosity</p>
      <h1 className="page-title">
        Results for
        <br />
        <span>“{searchTerm}”</span>
      </h1>
      <Notice state={state} />
      {!state.loading && !state.error && <VideoGrid items={state.items} />}
    </main>
  );
}
function Count({ value, label }) {
  if (value == null || !/^\d+$/.test(String(value))) return null;
  return (
    <span>
      {Intl.NumberFormat("en", {
        notation: "compact",
        maximumFractionDigits: 1,
      }).format(Number(value))}{" "}
      {label}
    </span>
  );
}
function VideoPage() {
  const { id } = useParams();
  const state = useLibrary("videos", { id });
  const item = state.items[0];
  return (
    <main id="main" className="detail-page">
      <Link className="back" to="/">
        ← Back to exploring
      </Link>
      <Notice state={state} noun="video" />
      {!state.loading && !state.error && item && (
        <>
          <div className="player">
            <iframe
              title={item.snippet?.title || "YouTube video"}
              src={
                "https://www.youtube-nocookie.com/embed/" +
                encodeURIComponent(id)
              }
              allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
          <div className="video-heading">
            <h1>{item.snippet?.title || "Untitled video"}</h1>
            <div className="video-stats">
              <Count value={item.statistics?.viewCount} label="views" />
              <Count value={item.statistics?.likeCount} label="likes" />
            </div>
          </div>
          {validChannel(item.snippet?.channelId) && (
            <Link className="button" to={"/channel/" + item.snippet.channelId}>
              {item.snippet.channelTitle} ↗
            </Link>
          )}
          <details className="description">
            <summary>About this video</summary>
            <p>{item.snippet?.description || "No description available."}</p>
          </details>
          <a
            className="external-video"
            href={"https://www.youtube.com/watch?v=" + encodeURIComponent(id)}
            target="_blank"
            rel="noopener noreferrer"
          >
            Playback unavailable? Watch on YouTube ↗
          </a>
        </>
      )}
    </main>
  );
}
function ChannelPage() {
  const { id } = useParams();
  const channel = useLibrary("channels", { id });
  const videos = useLibrary("search", { channelId: id });
  const item = channel.items[0];
  return (
    <main id="main" className="detail-page">
      <Link className="back" to="/">
        ← Back to exploring
      </Link>
      <Notice state={channel} noun="channel" />
      {!channel.loading && !channel.error && item && (
        <>
          <section className="channel-heading">
            {thumbnail(item.snippet) && (
              <img src={thumbnail(item.snippet)} alt="" />
            )}
            <div>
              <p className="eyebrow">A closer look</p>
              <h1>{item.snippet?.title || "Channel"}</h1>
              <Count
                value={item.statistics?.subscriberCount}
                label="subscribers"
              />
            </div>
          </section>
          <p className="channel-description">{item.snippet?.description}</p>
          <h2>From this channel.</h2>
          <Notice state={videos} />
          {!videos.loading && !videos.error && (
            <VideoGrid items={videos.items} />
          )}
        </>
      )}
    </main>
  );
}
function RoutePosition() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}
function NotFound() {
  return (
    <main id="main" className="notice detail-page">
      <h1>A different direction?</h1>
      <p>This page could not be found.</p>
      <Link className="button" to="/">
        Explore videos ↗
      </Link>
    </main>
  );
}
export default function App() {
  return (
    <BrowserRouter>
      <RoutePosition />
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/search/:searchTerm" element={<SearchPage />} />
        <Route path="/video/:id" element={<VideoPage />} />
        <Route path="/channel/:id" element={<ChannelPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </BrowserRouter>
  );
}
