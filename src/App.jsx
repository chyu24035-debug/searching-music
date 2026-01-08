import { useState } from "react";
import "./index.css";

const playlistLinks = {
  relax: "https://music.apple.com/jp/playlist/relax/pl.u-V9D7Z9pc383JzDD",
  up: "https://music.apple.com/jp/playlist/up/pl.u-76oN96yCvRvz5jj",
  rain: "https://music.apple.com/jp/playlist/rain/pl.u-JPAZBP3IL6L5Ykk",
  calm: "https://music.apple.com/jp/playlist/calm/pl.u-mJy89b8tNkN1Xdd",
  walk: "https://music.apple.com/jp/playlist/walk/pl.u-aZb0YZxC1G14B55"
};

function App() {
  const [artistInput, setArtistInput] = useState("");
  const [wordInput, setWordInput] = useState("");
  const [timeInput, setTimeInput] = useState("");

  const [combinedArtist, setCombinedArtist] = useState("");
  const [combinedKeyword, setCombinedKeyword] = useState("");
  const [combinedTime, setCombinedTime] = useState("");

  const [musicList, setMusicList] = useState([]);
  const [result, setResult] = useState("〇検索結果↓");

  function timeToSeconds(timeStr) {
    const [min, sec] = timeStr.split(":").map(Number);
    return min * 60 + sec;
  }

  function displayResults(resultsMap) {
    setMusicList(Array.from(resultsMap.values()));
    setResult("〇検索結果↓");
  }

  function searchByArtist(artist) {
    if (!artist) return;
    fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(
        artist
      )}&media=music&limit=20&country=JP`
    )
      .then(res => res.json())
      .then(data => setMusicList(data.results));
  }

  function searchByKeyword(word) {
    if (!word) return;
    fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(
        word
      )}&media=music&limit=20&country=JP`
    )
      .then(res => res.json())
      .then(data => setMusicList(data.results));
  }

  function searchByDuration(min, max) {
    fetch(
      `https://itunes.apple.com/search?term=music&media=music&limit=50&country=JP`
    )
      .then(res => res.json())
      .then(data => {
        const filtered = data.results.filter(
          item =>
            item.trackTimeMillis &&
            item.trackTimeMillis >= min &&
            item.trackTimeMillis <= max
        );
        setMusicList(filtered);
      });
  }

  function combinedSearch() {
    const fetches = [];
    const resultsMap = new Map();

    setMusicList([{ trackId: "loading", trackName: "検索中...", artistName: "" }]);

    if (combinedKeyword) {
      combinedKeyword.split(" ").forEach(word => {
        fetches.push(
          fetch(
            `https://itunes.apple.com/search?term=${encodeURIComponent(
              word
            )}&media=music&limit=20&country=JP`
          )
            .then(res => res.json())
            .then(data =>
              data.results.forEach(item =>
                resultsMap.set(item.trackId, item)
              )
            )
        );
      });
    }

    if (combinedArtist) {
      fetches.push(
        fetch(
          `https://itunes.apple.com/search?term=${encodeURIComponent(
            combinedArtist
          )}&media=music&limit=20&country=JP`
        )
          .then(res => res.json())
          .then(data =>
            data.results.forEach(item =>
              resultsMap.set(item.trackId, item)
            )
          )
      );
    }

    Promise.all(fetches).then(() => {
      let list = Array.from(resultsMap.values());

      if (combinedTime && combinedTime.includes(":")) {
        const sec = timeToSeconds(combinedTime);
        list = list.filter(
          item =>
            item.trackTimeMillis &&
            Math.abs(item.trackTimeMillis / 1000 - sec) <= 30
        );
      }

      setMusicList(list);
    });
  }

  return (
    <div>
      <h1>Searching Japanese Music!!</h1>

      <img src="/images/searchMusic.jpg" alt="サイトメイン画像" />

      <p>アーティスト名で検索</p>
      <input value={artistInput} onChange={e => setArtistInput(e.target.value)} />
      <button onClick={() => searchByArtist(artistInput)}>検索</button>

      <p>キーワードで検索</p>
      <input value={wordInput} onChange={e => setWordInput(e.target.value)} />
      <button onClick={() => searchByKeyword(wordInput)}>検索</button>

      <p>時間から検索</p>
      <input value={timeInput} onChange={e => setTimeInput(e.target.value)} />
      <button
        onClick={() => {
          if (!timeInput.includes(":")) {
            alert("4:00 のように入力してください");
            return;
          }
          const sec = timeToSeconds(timeInput);
          searchByDuration((sec - 30) * 1000, (sec + 30) * 1000);
        }}
      >
        検索
      </button>

      <p>まとめて検索</p>
      <input
        placeholder="アーティスト"
        value={combinedArtist}
        onChange={e => setCombinedArtist(e.target.value)}
      />
      <input
        placeholder="キーワード"
        value={combinedKeyword}
        onChange={e => setCombinedKeyword(e.target.value)}
      />
      <input
        placeholder="時間 4:00"
        value={combinedTime}
        onChange={e => setCombinedTime(e.target.value)}
      />
      <button onClick={combinedSearch}>検索</button>

      <p className="noBorder">{result}</p>

      <ul>
        {musicList.map(item => {
          let timeStr = "";
          if (item.trackTimeMillis) {
            const m = Math.floor(item.trackTimeMillis / 60000);
            const s = Math.floor((item.trackTimeMillis % 60000) / 1000)
              .toString()
              .padStart(2, "0");
            timeStr = `（${m}:${s}）`;
          }
          return (
            <li key={item.trackId}>
              {item.trackName} / {item.artistName} {timeStr}
            </li>
          );
        })}
      </ul>

      <hr />
      <p className="noBorder">☆おすすめ</p>
      <ul>
        <li><button onClick={() => window.open(playlistLinks.relax)}>relax</button></li>
        <li><button onClick={() => window.open(playlistLinks.up)}>up</button></li>
        <li><button onClick={() => window.open(playlistLinks.rain)}>rain</button></li>
        <li><button onClick={() => window.open(playlistLinks.calm)}>calm</button></li>
        <li><button onClick={() => window.open(playlistLinks.walk)}>walk</button></li>
      </ul>
    </div>
  );
}

export default App;
