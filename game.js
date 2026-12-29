(() => {
  "use strict";

  const CLUB_SEEDS = [
    { id: "northbridge", name: "Northbridge FC", league: "Premier Division", city: "Northbridge", color: "#b9e76a", level: 84, badge: "NB" },
    { id: "kingsport", name: "Kingsport Athletic", league: "Premier Division", city: "Kingsport", color: "#edc66c", level: 82, badge: "KA" },
    { id: "redhaven", name: "Redhaven United", league: "Premier Division", city: "Redhaven", color: "#f17e73", level: 79, badge: "RU" },
    { id: "bluecastle", name: "Bluecastle City", league: "Premier Division", city: "Bluecastle", color: "#73b5ef", level: 77, badge: "BC" },
    { id: "valencia", name: "Valencia del Mar", league: "Iberian League", city: "Valencia del Mar", color: "#e5aa5e", level: 83, badge: "VM" },
    { id: "real-sierra", name: "Real Sierra", league: "Iberian League", city: "Sierra", color: "#83a9e8", level: 81, badge: "RS" },
    { id: "solana", name: "Solana CF", league: "Iberian League", city: "Solana", color: "#ea796f", level: 78, badge: "SC" },
    { id: "granada-bay", name: "Granada Bay", league: "Iberian League", city: "Granada Bay", color: "#a5d795", level: 75, badge: "GB" },
    { id: "riverton", name: "Riverton 04", league: "Continental League", city: "Riverton", color: "#85c7bd", level: 82, badge: "R4" },
    { id: "ironstadt", name: "Ironstadt SV", league: "Continental League", city: "Ironstadt", color: "#d4a0d4", level: 80, badge: "IS" },
    { id: "waldheim", name: "Waldheim FC", league: "Continental League", city: "Waldheim", color: "#8acb87", level: 77, badge: "WF" },
    { id: "hafen", name: "Hafen 09", league: "Continental League", city: "Hafen", color: "#e7bd72", level: 75, badge: "H9" },
    { id: "montclair", name: "Montclair Olympique", league: "Ligue Nationale", city: "Montclair", color: "#9bc2ed", level: 82, badge: "MO" },
    { id: "saint-roux", name: "Saint-Roux FC", league: "Ligue Nationale", city: "Saint-Roux", color: "#e08083", level: 79, badge: "SR" },
    { id: "lumiere", name: "Lumière SC", league: "Ligue Nationale", city: "Lumière", color: "#d9d879", level: 77, badge: "LS" },
    { id: "port-azure", name: "Port Azure", league: "Ligue Nationale", city: "Port Azure", color: "#87c9df", level: 74, badge: "PA" }
  ];

  const FIRST_NAMES = ["Luca", "Mateo", "Elias", "Noah", "Rafael", "Milan", "Jonas", "Amir", "Sami", "Theo", "Nico", "Adrian", "Dario", "Ibrahim", "Felix", "Leon", "Rayan", "Hugo", "Yusuf", "Marco", "Evan", "Tariq", "Kai", "Oscar", "Mika", "Julian", "Robin", "Enzo", "Daniel", "Arman", "David", "Samir", "Alex", "Ruben", "Tomas", "Louis", "Gabriel", "Anton", "Sandro", "Kian"];
  const LAST_NAMES = ["Varela", "Moretti", "Lind", "Costa", "Bauer", "Silva", "Navarro", "Kovac", "Haddad", "Bennett", "Dubois", "Meyer", "Santos", "Rossi", "Petrov", "Alvarez", "Fischer", "Musa", "Cruz", "Amani", "Weber", "Torres", "Nordin", "Marin", "Keller", "Sato", "Conti", "Ramos", "Diop", "Voss", "Pereira", "Hansen", "Romero", "Becker", "Mori", "Salem", "Ilic", "Ferrer", "Duarte", "Osei"];
  const POSITIONS = ["GK", "RB", "CB", "CB", "LB", "DM", "CM", "CM", "RW", "ST", "LW"];
  const POSITION_NAMES = { GK: "Goalkeeper", RB: "Right back", CB: "Centre back", LB: "Left back", DM: "Defensive mid", CM: "Central mid", RW: "Right wing", ST: "Striker", LW: "Left wing" };
  const NAV = [
    ["overview", "⌂", "Overview"], ["squad", "◎", "First team"], ["league", "▤", "League"], ["europe", "✦", "Europe"], ["club", "▣", "Club office"]
  ];
  const app = document.getElementById("app");
  let state = loadState();
  let selectedMode = "manager";
  let selectedClubId = CLUB_SEEDS[0].id;
  let selectedPlayerId = null;
  let toastTimer;

  const playersByClub = {};
  const clubs = CLUB_SEEDS.map((club, clubIndex) => {
    playersByClub[club.id] = POSITIONS.map((position, index) => {
      const seed = clubIndex * POSITIONS.length + index;
      const overall = clamp(club.level + [0, -2, 1, -3, -1, 0, 2, -2, 1, 3, 0][index] - 3, 66, 91);
      return {
        id: `${club.id}-p${index + 1}`,
        name: `${FIRST_NAMES[seed % FIRST_NAMES.length]} ${LAST_NAMES[(seed * 7 + clubIndex) % LAST_NAMES.length]}`,
        number: [1, 2, 5, 4, 3, 6, 8, 10, 7, 9, 11][index],
        position,
        age: 19 + ((seed * 3 + 2) % 14),
        rating: overall,
        potential: clamp(overall + ((seed * 5) % 12), overall, 94),
        wage: Math.round((overall * 0.26 + (index === 9 ? 7 : 0)) / 5) * 5,
        appearances: 0,
        goals: 0,
        assists: 0,
        form: 6.7 + ((seed % 7) * 0.1)
      };
    });
    return { ...club, budget: (club.level * 4.2).toFixed(0), managerWage: 42 + (club.level - 74) * 2 };
  });
  if (state?.playerData) {
    for (const club of clubs) {
      if (Array.isArray(state.playerData[club.id]) && state.playerData[club.id].length) {
        playersByClub[club.id] = state.playerData[club.id];
      }
    }
  }
  if (state) {
    state.version = 2;
    state.year ||= 2026;
    state.season ||= 1;
    state.week = clamp(Number(state.week) || 1, 1, 30);
    state.teams ||= {};
    state.results ||= [];
    state.europeResults ||= [];
    state.cupTables ||= {};
    state.cupEntrants ||= seasonCupEntrants();
    state.offers = (state.offers || []).map((offer) => ({ rounds: 1, expiresAt: state.week + 3, ...offer }));
    state.lastOfferMatchday ||= 0;
  }

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem("pro-football-save"));
      return saved && [1, 2].includes(saved.version) ? saved : null;
    } catch (error) {
      console.warn("Could not read the saved career.", error);
      return null;
    }
  }
  function save() {
    try {
      state.playerData = playersByClub;
      localStorage.setItem("pro-football-save", JSON.stringify(state));
    } catch (error) {
      console.error("Could not save your career.", error);
      showToast("Save failed. Check your browser storage settings.");
    }
  }
  function clamp(value, min, max) { return Math.min(max, Math.max(min, value)); }
  function clubById(id) { return clubs.find((club) => club.id === id) || clubs[0]; }
  function roster(clubId) { return playersByClub[clubId] || []; }
  function playerById(id) {
    for (const list of Object.values(playersByClub)) {
      const player = list.find((item) => item.id === id);
      if (player) return player;
    }
    return null;
  }
  function teamState(id) {
    state.teams[id] ||= { played: 0, wins: 0, draws: 0, losses: 0, gf: 0, ga: 0, points: 0, morale: 70 };
    return state.teams[id];
  }
  function currentClub() { return clubById(state.clubId); }
  function currentPlayer() { return playerById(state.playerId); }
  function ownLeague() { return clubs.filter((club) => club.league === currentClub().league); }
  function currency(value) { return `€${Math.round(value)}k/wk`; }
  function esc(value) { return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]); }
  function crest(club, mini = false) {
    return `<span class="${mini ? "mini-crest" : "crest"}" style="--club-color:${club.color}">${club.badge}</span>`;
  }
  function showToast(message) {
    document.querySelector(".toast")?.remove();
    const node = document.createElement("div");
    node.className = "toast";
    node.textContent = message;
    document.body.append(node);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => node.remove(), 3000);
  }

  function render() {
    if (!state) return renderSetup();
    renderGame();
  }

  function renderSetup() {
    const selectedClub = clubById(selectedClubId);
    const options = clubs.map((club) => `<option value="${club.id}" ${club.id === selectedClubId ? "selected" : ""}>${esc(club.name)} · ${esc(club.league)}</option>`).join("");
    const playerOptions = roster(selectedClubId).map((player) => `<option value="${player.id}" ${player.id === selectedPlayerId ? "selected" : ""}>#${player.number} · ${esc(player.name)} · ${player.position} · ${player.rating} OVR</option>`).join("");
    app.innerHTML = `
      <div class="shell">
        <header class="topbar">
          <a class="brand" href="#" aria-label="PRO FOOTBALL home"><span class="brand-mark">P</span><span class="brand-name">PRO <span>FOOTBALL</span></span></a>
          <div class="top-meta">A new season. A new story.</div>
        </header>
        <section class="intro">
          <div class="eyebrow">The touchline is yours</div>
          <h1>Write your own<br><em>football story.</em></h1>
          <p>Build a club into a contender or fight your way from prospect to legend. Every decision is yours.</p>
        </section>
        <section class="setup-grid">
          <div class="card card-pad">
            <h2 class="card-title">Choose your career</h2>
            <div class="career-choice">
              <button class="choice ${selectedMode === "manager" ? "selected" : ""}" data-action="mode" data-mode="manager">
                <span class="choice-icon">♙</span><strong>Manager career</strong><small>Pick your club, set the squad's wages and lead them through the season.</small>
              </button>
              <button class="choice ${selectedMode === "player" ? "selected" : ""}" data-action="mode" data-mode="player">
                <span class="choice-icon">⚽</span><strong>Player career</strong><small>Make the team, earn your place and negotiate the next contract.</small>
              </button>
            </div>
            <div class="field" style="margin-top:20px">
              <label class="field-label" for="club-choice">Start at a club</label>
              <select class="select" id="club-choice">${options}</select>
            </div>
            ${selectedMode === "player" ? `<div class="field"><label class="field-label" for="player-choice">Choose your player</label><select class="select" id="player-choice">${playerOptions}</select></div>` : ""}
            <div class="club-preview" style="--club-color:${selectedClub.color}">
              ${crest(selectedClub)}
              <div><div class="club-name">${esc(selectedClub.name)}</div><div class="club-meta">${esc(selectedClub.city)} · ${esc(selectedClub.league)} · Club rating ${selectedClub.level}</div></div>
              <span class="tag lime" style="margin-left:auto">${selectedClub.level}</span>
            </div>
          </div>
          <div class="card card-pad setup-right">
            <div>
              <div class="eyebrow">The world of pro football</div>
              <h2 class="heading" style="font-size:25px;margin-top:8px">A whole season<br>to make your own.</h2>
              <p class="muted">16 original clubs across four leagues. Play for league points, then take on the continent in the Champions Cup and Europa Cup.</p>
              <div class="notice" style="margin-top:16px"><strong>Every match matters.</strong><br>Pick your starting eleven, keep an eye on the wage bill and see how your story unfolds week by week.</div>
            </div>
            <div class="setup-actions">
              <span class="small-text muted">Your career saves on this device.</span>
              <button class="btn" data-action="start-career">Start career <span aria-hidden="true">→</span></button>
            </div>
          </div>
        </section>
        <div class="footer">All clubs and players in PRO FOOTBALL are original fictional characters.</div>
      </div>`;
  }

  function renderGame() {
    const club = currentClub();
    const page = state.page || "overview";
    const playerMode = state.mode === "player";
    const player = playerMode ? currentPlayer() : null;
    const team = teamState(club.id);
    const stats = player ? `<span class="tag">${POSITION_NAMES[player.position]}</span><span class="tag">Age ${player.age}</span>` : `<span class="tag">${esc(club.league)}</span><span class="tag">Matchday ${state.week} / 30</span>`;
    app.innerHTML = `
      <div class="shell">
        <header class="topbar">
          <a class="brand" href="#" data-action="go-overview" aria-label="PRO FOOTBALL overview"><span class="brand-mark">P</span><span class="brand-name">PRO <span>FOOTBALL</span></span></a>
          <div class="top-meta">${playerMode ? "PLAYER CAREER" : "MANAGER CAREER"} <span style="color:var(--lime)">·</span> YEAR ${state.year} / SEASON ${state.season} / MATCHDAY ${state.week} OF 30</div>
        </header>
        <div class="page-head">
          <div><div class="eyebrow">${playerMode ? "Your journey" : "The gaffer’s office"}</div><h1 class="heading">${playerMode ? esc(player?.name || "Your player") : pageTitle(page)}</h1><p class="subheading">${playerMode ? `Making a name at ${esc(club.name)}. Your next performance could change everything.` : `The season is moving. Keep the squad sharp and ${esc(club.name)} climbing.`}</p></div>
          <div style="display:flex;align-items:center;gap:10px">${stats}<button class="btn" data-action="advance">${playerMode ? "Play next match" : "Advance week"} <span aria-hidden="true">→</span></button></div>
        </div>
        <div class="dashboard-layout">
          <aside class="card sidebar">
            <div class="side-club" style="--club-color:${club.color}">
              <div class="club-preview" style="margin:0;padding:0;border:0;background:none">
                ${crest(club)}
                <div><div class="club-name">${esc(club.name)}</div><div class="club-meta">${playerMode ? "Player career" : esc(club.league)}</div></div>
              </div>
            </div>
            <nav class="side-nav" aria-label="Career navigation">
              ${playerMode ? `<button class="nav-btn ${page === "overview" ? "active" : ""}" data-action="navigate" data-page="overview"><span class="nav-icon">⌂</span>My career</button><button class="nav-btn ${page === "squad" ? "active" : ""}" data-action="navigate" data-page="squad"><span class="nav-icon">◎</span>Squad</button><button class="nav-btn ${page === "league" ? "active" : ""}" data-action="navigate" data-page="league"><span class="nav-icon">▤</span>League</button><button class="nav-btn ${page === "europe" ? "active" : ""}" data-action="navigate" data-page="europe"><span class="nav-icon">✦</span>Europe</button>` : NAV.map(([key, icon, label]) => `<button class="nav-btn ${page === key ? "active" : ""}" data-action="navigate" data-page="${key}"><span class="nav-icon">${icon}</span>${label}</button>`).join("")}
            </nav>
            <div class="side-bottom"><button class="btn ghost small" data-action="new-career">↶ New career</button></div>
          </aside>
          <main class="main-content">${state.newSeasonNotice ? `<div class="notice" style="margin-bottom:14px"><strong>Welcome to ${state.newSeasonNotice.year} · Season ${state.newSeasonNotice.season}</strong><br>New season started after 30 matches. Last year you finished ${ordinal(state.newSeasonNotice.position)} in ${esc(state.newSeasonNotice.league)} with ${state.newSeasonNotice.points} points${state.newSeasonNotice.champion ? " and won the league title" : ""}. Player career totals carry over.</div>` : ""}${page === "overview" ? renderOverview(club, team, player) : page === "squad" ? renderSquad(club, player) : page === "league" ? renderLeague(club) : page === "europe" ? renderEurope(club) : renderClubOffice(club)}</main>
        </div>
        <div class="footer">PRO FOOTBALL · An original career game · Progress is saved on this device</div>
      </div>
      ${state.pendingOffer ? renderOfferModal(state.pendingOffer) : ""}`;
  }

  function pageTitle(page) {
    return ({ overview: "Season overview", squad: "First team", league: "League table", europe: "European nights", club: "Club office" })[page] || "Season overview";
  }

  function wageTotal(clubId) { return roster(clubId).reduce((sum, player) => sum + player.wage, 0); }
  function renderOverview(club, team, player) {
    if (player) return renderPlayerOverview(club, player);
    const recent = state.results.slice(-3).reverse();
    const next = nextFixture(club.id);
    const opponent = clubById(next.opponent);
    const played = ownLeague().reduce((sum, item) => sum + teamState(item.id).played, 0) / ownLeague().length;
    const isEuropeWeek = state.week % 3 === 0;
    const weeklyResults = recent.length ? recent.map((result) => {
      const rival = clubById(result.opponent);
      const ownScore = result.clubId === club.id ? result.for : result.against;
      const rivalScore = result.clubId === club.id ? result.against : result.for;
      return `<div class="fixture"><div class="fixture-teams">${crest(club, true)} ${esc(club.name)} <span class="muted">vs</span> ${crest(rival, true)} ${esc(rival.name)}</div><div class="fixture-score">${ownScore} – ${rivalScore}</div></div>`;
    }).join("") : `<div class="empty">Your first match is waiting. Advance the week to kick off the season.</div>`;
    return `
      <div class="stats-row">
        ${statCard("League position", `#${positionInLeague(club.id)}`, `${team.points} points`)}
        ${statCard("Matches played", Math.round(played), "In your league")}
        ${statCard("Club morale", `${team.morale}%`, team.morale > 75 ? "The dressing room is happy" : "A good result lifts the mood")}
        ${statCard("Matchday", `${state.week} / 30`, isEuropeWeek ? "European matchweek" : "League matchweek")}
      </div>
      <div class="dashboard-grid">
        <section class="card card-pad">
          <h2 class="card-title">Tactical board <span class="tag green">4–3–3</span></h2>
          ${pitchMarkup(club, opponent)}
          <p class="small-text muted" style="margin:13px 0 0">Starting XI · 11 players on the pitch · Shape 4-3-3</p>
        </section>
        <div style="display:grid;gap:14px;align-content:start">
          <section class="card next-match card-pad">
            <div class="card-title" style="margin-bottom:0"><span>Next fixture</span><span class="tag ${isEuropeWeek ? "gold" : ""}">${isEuropeWeek ? "EUROPE" : "LEAGUE"}</span></div>
            <div class="matchup">
              <div class="match-team" style="--club-color:${club.color}">${crest(club)}<span class="small-text">${esc(club.name)}</span></div>
              <span class="versus">VS</span>
              <div class="match-team" style="--club-color:${opponent.color}">${crest(opponent)}<span class="small-text">${esc(opponent.name)}</span></div>
            </div>
            <button class="btn" style="width:100%" data-action="advance">Prepare for match <span>→</span></button>
          </section>
          <section class="card card-pad"><h2 class="card-title">Latest results <span class="tag">Matchday ${state.week}</span></h2>${weeklyResults}</section>
        </div>
      </div>
      <div class="dashboard-grid" style="margin-top:14px">
        <section class="card card-pad"><h2 class="card-title">Your league <button class="btn ghost small" data-action="navigate" data-page="league">Full table →</button></h2>${renderTable(club.league, club.id, true)}</section>
        <section class="card card-pad"><h2 class="card-title">Squad status</h2>${renderBudget(club)}<div class="notice" style="margin-top:15px"><strong>Manager tip</strong><br>Set fair wages in the First team tab. Happy players bring better performances.</div></section>
      </div>`;
  }

  function renderPlayerOverview(club, player) {
    const appearances = player.appearances;
    const form = player.form.toFixed(1);
    const offers = state.offers || [];
    const offerMarkup = offers.length ? offers.map((offer, index) => {
      const target = clubById(offer.clubId);
      return `<div class="offer-card"><div><div class="offer-title">${esc(target.name)} · bid round ${offer.rounds}</div><div class="small-text muted">${esc(target.league)} · ${offer.years}-year contract</div></div><div style="text-align:right"><div class="offer-wage">${currency(offer.wage)}</div><button class="btn small" data-action="consider-offer" data-index="${index}" style="margin-top:8px">Review bid</button></div></div>`;
    }).join("") : `<div class="notice"><strong>The scouts are watching.</strong><br>Put in a good performance and other clubs may come calling with a contract offer.</div>`;
    return `
      <section class="card player-hero" style="--club-color:${club.color}">
        <div class="player-hero-main"><div class="player-avatar">${player.number}</div><div><div class="eyebrow">${esc(club.name)} · #${player.number}</div><h2>${esc(player.name)}</h2><div class="player-meta"><span class="tag lime">${POSITION_NAMES[player.position]}</span><span class="tag">Age ${player.age}</span><span class="tag">Overall ${player.rating}</span></div></div></div>
        <div class="player-metrics"><div class="metric"><strong>${appearances}</strong><span>Appearances</span></div><div class="metric"><strong>${player.goals}</strong><span>Goals</span></div><div class="metric"><strong>${player.assists}</strong><span>Assists</span></div><div class="metric"><strong>${form}</strong><span>Form</span></div><div class="metric"><strong>${currency(player.wage)}</strong><span>Weekly wage</span></div></div>
      </section>
      <div class="dashboard-grid" style="margin-top:14px">
        <section class="card card-pad"><h2 class="card-title">Your season <span class="tag green">Matchday ${state.week} / 30</span></h2><p class="muted">Show the manager what you can do. Match ratings, goals and assists build your reputation and unlock better contracts.</p>${playerSkill("Finishing", player.rating + (player.position === "ST" ? 5 : -1))}${playerSkill("Passing", player.rating + (["CM", "DM"].includes(player.position) ? 4 : 0))}${playerSkill("Pace", player.rating + (["RW", "LW"].includes(player.position) ? 6 : 1))}${playerSkill("Defending", player.rating + (["CB", "LB", "RB", "DM"].includes(player.position) ? 5 : -8))}<button class="btn" style="margin-top:13px" data-action="advance">Play next match <span>→</span></button></section>
        <section class="card card-pad"><h2 class="card-title">Bidding war <span class="tag gold">${offers.length} club${offers.length === 1 ? "" : "s"}</span></h2><p class="small-text muted">${offers.length > 1 ? "Clubs are competing for your signature. A strong match can push their weekly wage bids higher." : "After matchday 3, clubs can make competing contract bids for you."}</p>${offerMarkup}</section>
      </div>
      <div class="dashboard-grid" style="margin-top:14px">
        <section class="card card-pad"><h2 class="card-title">Your club · ${esc(club.league)}</h2>${renderTable(club.league, club.id, true)}</section>
        <section class="card card-pad"><h2 class="card-title">Matchday XI</h2>${pitchMarkup(club, nextFixture(club.id).opponent ? clubById(nextFixture(club.id).opponent) : club)}</section>
      </div>`;
  }

  function playerSkill(label, value) {
    const skill = clamp(value, 38, 97);
    return `<div class="skill-row"><span class="skill-name">${label}</span><span class="skill-track"><span style="width:${skill}%"></span></span><span class="skill-value">${skill}</span></div>`;
  }

  function statCard(label, value, note) {
    return `<div class="card stat-card"><div class="stat-label">${label}</div><div class="stat-value">${value}</div><div class="stat-note">${note}</div></div>`;
  }

  function pitchMarkup(club, opponent) {
    const starters = roster(club.id);
    const formation = starters.map((player, index) => {
      const side = index < 5 ? "home" : "away";
      const number = `<span class="player-dot">${player.number}</span>`;
      return `<span title="${esc(player.name)} · ${player.position}">${number}</span>`;
    }).join("");
    return `<div class="pitch"><div class="center-circle"></div><div class="pitch-info">${esc(club.name)} <span style="color:#eaf1e8">· 4-3-3 ·</span> ${esc(opponent.name)}</div><div class="formation"><div class="formation-side home">${starters.slice(0, 5).map((player) => `<span title="${esc(player.name)} #${player.number}" class="player-dot">${player.number}</span>`).join("")}</div><div class="formation-side away">${starters.slice(5).map((player) => `<span title="${esc(player.name)} #${player.number}" class="player-dot away-dot">${player.number}</span>`).join("")}</div></div></div>`;
  }

  function renderBudget(club) {
    const total = wageTotal(club.id);
    const limit = Number(club.budget);
    const width = clamp(total / limit * 100, 0, 100);
    return `<div class="budget-caption"><span>Wage budget</span><strong style="color:${total > limit ? "var(--red)" : "var(--text)"}">${currency(total)} / ${currency(limit)}</strong></div><div class="budget-bar ${total > limit ? "over" : ""}"><span style="width:${width}%"></span></div><div class="budget-caption"><span>${total > limit ? "Over budget — adjust player wages" : "Remaining"}</span><span>${currency(Math.max(0, limit - total))}</span></div>`;
  }

  function renderSquad(club, playerCareer) {
    const team = roster(club.id);
    return `
      <div class="stats-row">${statCard("First team", "11", "Starting players")}${statCard("Squad average", Math.round(team.reduce((s, p) => s + p.rating, 0) / team.length), "Overall rating")}${statCard("Wage spend", currency(wageTotal(club.id)), "Per week")}${statCard("Wage budget", currency(Number(club.budget)), "Club allocation")}</div>
      <section class="card card-pad">
        <h2 class="card-title">First-team squad <span class="tag lime">4–3–3 · 11 players</span></h2>
        ${playerCareer ? `<p class="muted small-text">Meet your teammates and check out the competition for places.</p>` : `<p class="muted small-text">Adjust a player's weekly wage, then save your changes. The squad's total must fit the club budget.</p>${renderBudget(club)}`}
        <div class="table-wrap"><table class="squad-table"><thead><tr><th>#</th><th>Player</th><th>Pos</th><th>Age</th><th>OVR</th><th>Form</th><th>Goals</th>${playerCareer ? "" : "<th>Weekly wage</th>"}</tr></thead><tbody>${team.map((item) => `<tr class="${playerCareer && currentPlayer()?.id === item.id ? "highlight-row" : ""}"><td>${item.number}</td><td><span class="player-name">${esc(item.name)}</span></td><td><span class="tag">${item.position}</span></td><td>${item.age}</td><td class="rating">${item.rating}</td><td>${item.form.toFixed(1)}</td><td>${item.goals}</td>${playerCareer ? "" : `<td><input aria-label="Weekly wage for ${esc(item.name)}" type="number" min="5" max="500" step="5" value="${item.wage}" data-wage="${item.id}"></td>`}</tr>`).join("")}</tbody></table></div>
        ${playerCareer ? "" : `<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:18px"><span class="small-text muted">Set wages in thousands of euros per week.</span><button class="btn" data-action="save-wages">Save wage changes</button></div>`}
      </section>`;
  }

  function renderTable(league, highlightId, compact = false) {
    const rows = clubs.filter((club) => club.league === league).map((club) => ({ club, stats: teamState(club.id) }))
      .sort((a, b) => b.stats.points - a.stats.points || (b.stats.gf - b.stats.ga) - (a.stats.gf - a.stats.ga) || b.club.level - a.club.level);
    return `<div class="table-wrap"><table><thead><tr><th>#</th><th>Club</th><th>P</th><th>W</th><th>D</th><th>L</th><th>GD</th><th>Pts</th></tr></thead><tbody>${rows.map(({ club, stats }, index) => `<tr class="${club.id === highlightId ? "highlight-row" : ""}"><td class="rank">${index + 1}</td><td><span class="team-cell" style="--club-color:${club.color}">${crest(club, true)}${esc(club.name)}</span></td><td>${stats.played}</td><td>${stats.wins}</td><td>${stats.draws}</td><td>${stats.losses}</td><td>${stats.gf - stats.ga > 0 ? "+" : ""}${stats.gf - stats.ga}</td><td><strong>${stats.points}</strong></td></tr>`).join("")}</tbody></table></div>`;
  }

  function renderLeague(club) {
    return `<div class="stats-row">${statCard("League", esc(club.league), "Four original clubs")}${statCard("Position", `#${positionInLeague(club.id)}`, "After matches played")}${statCard("Points", teamState(club.id).points, "Three for a win")}${statCard("Matchday", `${state.week} / 30`, "Yearly league season")}</div>
      <section class="card card-pad"><h2 class="card-title">${esc(club.league)} <span class="tag green">Official table</span></h2>${renderTable(club.league, club.id)}</section>
      <div class="dashboard-grid" style="margin-top:14px"><section class="card card-pad"><h2 class="card-title">League rules</h2><p class="muted">Every club plays 30 league fixtures per year. A win is worth 3 points and a draw is worth 1. Goal difference is the first tie-breaker.</p><div class="notice"><strong>Season format</strong><br>30 matchdays · 4 clubs per league · 1 champion</div></section><section class="card card-pad"><h2 class="card-title">All leagues</h2>${["Premier Division", "Iberian League", "Continental League", "Ligue Nationale"].map((name) => `<div class="fixture"><span>${esc(name)}</span><span class="tag">${clubs.filter((c) => c.league === name).length} clubs</span></div>`).join("")}</section></div>`;
  }

  function cupTeams(cup) {
    const key = cup === "Champions Cup" ? "champions" : "europa";
    return (state.cupEntrants?.[key] || []).map(clubById);
  }
  function renderEurope(club) {
    const selected = cupTeams("Champions Cup").some((team) => team.id === club.id) ? "Champions Cup" : "Europa Cup";
    const cups = ["Champions Cup", "Europa Cup"];
    return `<div class="notice" style="margin-bottom:14px"><strong>Continental competition.</strong> ${esc(club.name)} are entered in the ${selected}. European matchweeks arrive every third week.</div>
      <div class="dashboard-grid">${cups.map((cup) => {
        const teams = cupTeams(cup);
        const isTeam = teams.some((item) => item.id === club.id);
        const groupTables = ["A", "B"].map((group, index) => renderCupTable(cup, teams.slice(index * 4, index * 4 + 4), group, club.id)).join("");
        const latest = (state.europeResults || []).filter((item) => item.cup === cup).slice(-4).reverse();
        const results = latest.length ? latest.map((item) => `<div class="fixture"><span class="fixture-teams">${crest(clubById(item.home), true)} ${esc(clubById(item.home).name)} <span class="muted">vs</span> ${crest(clubById(item.away), true)} ${esc(clubById(item.away).name)}</span><span class="fixture-score">${item.for} – ${item.against}</span></div>`).join("") : `<div class="empty">The group stage begins on the first European matchweek.</div>`;
        return `<section class="card card-pad"><h2 class="card-title">${cup} <span class="tag ${cup === selected ? "gold" : ""}">${cup === selected ? "YOUR CUP" : "CONTINENTAL"}</span></h2><p class="small-text muted">${cup === "Champions Cup" ? "The top two from each domestic league." : "The next two finishers from every domestic league."}</p><div class="fixture"><span class="small-text">${isTeam ? `${esc(club.name)} · Group ${teams.findIndex((team) => team.id === club.id) < 4 ? "A" : "B"}` : "Group stage · 8 clubs"}</span><span class="tag">${isTeam ? "Qualified" : "Continental"}</span></div>${groupTables}<h3 class="card-title" style="margin-top:20px">Latest cup fixtures</h3>${results}<div class="small-text muted" style="margin-top:12px">${state.week % 3 === 0 ? "European matchweek is live." : `Next European matchweek: week ${state.week + (3 - state.week % 3)}.`}</div></section>`;
      }).join("")}</div>`;
  }

  function renderCupTable(cup, teams, group, highlightId) {
    const rows = teams.map((team) => ({ team, stats: cupTeamState(cup, team.id) })).sort((a, b) => b.stats.points - a.stats.points || (b.stats.gf - b.stats.ga) - (a.stats.gf - a.stats.ga) || b.team.level - a.team.level);
    return `<h3 class="small-text" style="margin:15px 0 5px;color:var(--lime)">GROUP ${group}</h3><div class="table-wrap"><table><thead><tr><th>#</th><th>Club</th><th>P</th><th>GD</th><th>Pts</th></tr></thead><tbody>${rows.map(({ team, stats }, index) => `<tr class="${team.id === highlightId ? "highlight-row" : ""}"><td>${index + 1}</td><td><span class="team-cell" style="--club-color:${team.color}">${crest(team, true)}${esc(team.name)}</span></td><td>${stats.played}</td><td>${stats.gf - stats.ga > 0 ? "+" : ""}${stats.gf - stats.ga}</td><td><strong>${stats.points}</strong></td></tr>`).join("")}</tbody></table></div>`;
  }

  function cupTeamState(cup, teamId) {
    state.cupTables ||= {};
    const key = `${cup}:${teamId}`;
    state.cupTables[key] ||= { played: 0, points: 0, gf: 0, ga: 0 };
    return state.cupTables[key];
  }

  function renderClubOffice(club) {
    const team = teamState(club.id);
    const managerWage = state.managerWage ?? club.managerWage;
    return `<div class="stats-row">${statCard("Payroll cap", currency(Number(club.budget)), "Weekly club budget")}${statCard("Weekly wages", currency(wageTotal(club.id)), "Player payroll")}${statCard("Manager wage", currency(managerWage), "Your contract")}${statCard("Dressing room", `${team.morale}%`, "Squad morale")}</div>
      <div class="dashboard-grid">
        <section class="card card-pad"><h2 class="card-title">Manager contract</h2><p class="muted">Your weekly salary is negotiated by the board. Results and morale determine whether they offer you a better deal.</p><div class="club-preview" style="--club-color:${club.color}">${crest(club)}<div><div class="club-name">${esc(club.name)}</div><div class="club-meta">Board confidence · ${team.morale}%</div></div></div><div class="notice" style="margin-top:14px"><strong>${team.morale > 76 ? "The board is impressed." : "The board expects results."}</strong><br>Keep the squad motivated and push for a strong league finish to improve your contract.</div></section>
        <section class="card card-pad"><h2 class="card-title">Payroll control</h2>${renderBudget(club)}<p class="muted small-text">Player wages are set individually in the First team tab. Keep total weekly payroll within the club's budget.</p><button class="btn secondary" data-action="navigate" data-page="squad">Manage player wages →</button></section>
      </div>
      <section class="card card-pad" style="margin-top:14px"><h2 class="card-title">Club profile <span class="tag lime">${esc(club.league)}</span></h2><div class="stats-row" style="margin:0">${statCard("City", esc(club.city), "Home ground")}${statCard("Club rating", club.level, "Current squad strength")}${statCard("League position", `#${positionInLeague(club.id)}`, "Current standing")}${statCard("Season target", "Top half", "Board expectation")}</div></section>`;
  }

  function renderOfferModal(offer) {
    const target = clubById(offer.clubId);
    return `<div class="modal-backdrop"><div class="card modal" role="dialog" aria-modal="true" aria-labelledby="offer-heading"><div class="eyebrow">${state.offers.length > 1 ? `Bidding war · ${state.offers.length} clubs` : "Contract on the table"}</div><h2 id="offer-heading">${esc(target.name)} want you</h2><p>${esc(target.league)} · ${offer.years}-year contract · bid round ${offer.rounds}</p><div class="notice"><strong>${currency(offer.wage)}</strong><br>Current wage: ${currency(currentPlayer().wage)}. Other clubs may raise their bids as you play.</div><div class="modal-actions"><button class="btn ghost" data-action="decline-offer" data-index="${offer.index}">Pass on bid</button><button class="btn secondary" data-action="close-offer">Keep negotiating</button><button class="btn" data-action="accept-offer" data-index="${offer.index}">Accept offer</button></div></div></div>`;
  }

  function ordinal(value) {
    const mod100 = value % 100;
    if (mod100 >= 11 && mod100 <= 13) return `${value}th`;
    return `${value}${({ 1: "st", 2: "nd", 3: "rd" })[value % 10] || "th"}`;
  }

  function positionInLeague(clubId) {
    const league = clubById(clubId).league;
    const table = clubs.filter((club) => club.league === league).sort((a, b) => {
      const x = teamState(a.id), y = teamState(b.id);
      return y.points - x.points || (y.gf - y.ga) - (x.gf - x.ga) || b.level - a.level;
    });
    return table.findIndex((club) => club.id === clubId) + 1;
  }

  function nextFixture(clubId) {
    const fixture = allWeeklyFixtures().find(([homeId, awayId]) => homeId === clubId || awayId === clubId);
    return { opponent: fixture?.[0] === clubId ? fixture[1] : fixture?.[0] || clubs.find((club) => club.id !== clubId).id };
  }

  function startCareer() {
    const club = clubById(selectedClubId);
    const mainPlayer = roster(club.id).find((player) => player.id === selectedPlayerId) || roster(club.id).find((player) => player.position === "ST") || roster(club.id)[0];
    state = {
      version: 2,
      mode: selectedMode,
      clubId: club.id,
      playerId: selectedMode === "player" ? mainPlayer.id : null,
      year: 2026,
      season: 1,
      week: 1,
      page: "overview",
      teams: {},
      results: [],
      europeResults: [],
      cupTables: {},
      cupEntrants: seasonCupEntrants(),
      offers: [],
      lastOfferMatchday: 0,
      pendingOffer: null,
      managerWage: club.managerWage
    };
    save();
    render();
  }

  function simulateMatch() {
    const club = currentClub();
    let resultForCareer;
    const fixtures = allWeeklyFixtures();
    for (const [homeId, awayId] of fixtures) {
      const homeClub = clubById(homeId);
      const awayClub = clubById(awayId);
      const homeRating = roster(homeId).reduce((sum, player) => sum + player.rating, 0) / roster(homeId).length;
      const awayRating = roster(awayId).reduce((sum, player) => sum + player.rating, 0) / roster(awayId).length;
      const edge = (homeRating - awayRating) / 13 + .24 + Math.random() * 1.6 - .8;
      const homeGoals = Math.min(5, Math.max(0, Math.round(1.25 + edge + Math.random() * 1.4)));
      const awayGoals = Math.min(5, Math.max(0, Math.round(1.15 - edge + Math.random() * 1.5)));
      updateStandings(homeId, homeGoals, awayGoals);
      updateStandings(awayId, awayGoals, homeGoals);
      recordSquadStats(roster(homeId), homeGoals);
      recordSquadStats(roster(awayId), awayGoals);
      if (homeId === club.id) resultForCareer = { club: homeClub, opponent: awayClub, goalsFor: homeGoals, goalsAgainst: awayGoals };
      if (awayId === club.id) resultForCareer = { club: awayClub, opponent: homeClub, goalsFor: awayGoals, goalsAgainst: homeGoals };
    }
    let europeanResult = null;
    if (state.week % 3 === 0) europeanResult = simulateEuropeanMatchweek();
    state.results.push({ clubId: club.id, opponent: resultForCareer.opponent.id, for: resultForCareer.goalsFor, against: resultForCareer.goalsAgainst, week: state.week });
    if (state.results.length > 10) state.results.shift();
    const team = teamState(club.id);
    team.morale = clamp(team.morale + (resultForCareer.goalsFor > resultForCareer.goalsAgainst ? 4 : resultForCareer.goalsFor === resultForCareer.goalsAgainst ? 1 : -5), 43, 96);
    resultForCareer.europe = europeanResult;
    return resultForCareer;
  }

  function seasonCupEntrants() {
    const byLeague = [...new Set(clubs.map((club) => club.league))].map((league) =>
      clubs.filter((club) => club.league === league).sort((a, b) => b.level - a.level)
    );
    return {
      champions: byLeague.flatMap((league) => league.slice(0, 2).map((club) => club.id)),
      europa: byLeague.flatMap((league) => league.slice(2).map((club) => club.id))
    };
  }

  function simulateEuropeanMatchweek() {
    const matchday = Math.floor((state.week - 1) / 3) % 6;
    let userResult = null;
    for (const cup of ["Champions Cup", "Europa Cup"]) {
      const teams = cupTeams(cup);
      const rounds = [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]];
      for (let group = 0; group < 2; group++) {
        const groupTeams = teams.slice(group * 4, group * 4 + 4);
        for (const [first, second] of rounds[matchday % 3]) {
          const home = groupTeams[matchday < 3 ? first : second];
          const away = groupTeams[matchday < 3 ? second : first];
          const edge = (home.level - away.level) / 13 + .24 + Math.random() * 1.6 - .8;
          const homeGoals = Math.min(5, Math.max(0, Math.round(1.2 + edge + Math.random() * 1.3)));
          const awayGoals = Math.min(5, Math.max(0, Math.round(1.1 - edge + Math.random() * 1.3)));
          updateCupTable(cup, home.id, homeGoals, awayGoals);
          updateCupTable(cup, away.id, awayGoals, homeGoals);
          const item = { cup, home: home.id, away: away.id, for: homeGoals, against: awayGoals, matchday: matchday + 1 };
          state.europeResults.push(item);
          if (home.id === currentClub().id) userResult = item;
          if (away.id === currentClub().id) userResult = { ...item, home: away.id, away: home.id, for: awayGoals, against: homeGoals };
        }
      }
    }
    if (state.europeResults.length > 48) state.europeResults.splice(0, state.europeResults.length - 48);
    return userResult;
  }

  function updateCupTable(cup, clubId, goalsFor, goalsAgainst) {
    const stats = cupTeamState(cup, clubId);
    stats.played++;
    stats.gf += goalsFor;
    stats.ga += goalsAgainst;
    if (goalsFor > goalsAgainst) stats.points += 3;
    else if (goalsFor === goalsAgainst) stats.points++;
  }

  function allWeeklyFixtures() {
    const rounds = [
      [[0, 1], [2, 3]],
      [[0, 2], [1, 3]],
      [[0, 3], [1, 2]]
    ];
    const roundIndex = (state.week - 1) % 6;
    const pairings = rounds[roundIndex % 3];
    const leagues = [...new Set(clubs.map((club) => club.league))];
    return leagues.flatMap((leagueName) => {
      const league = clubs.filter((item) => item.league === leagueName);
      return pairings.map(([homeIndex, awayIndex]) => {
        const home = roundIndex < 3 ? homeIndex : awayIndex;
        const away = roundIndex < 3 ? awayIndex : homeIndex;
        return [league[home].id, league[away].id];
      });
    });
  }

  function updateStandings(clubId, goalsFor, goalsAgainst) {
    const table = teamState(clubId);
    table.played++;
    table.gf += goalsFor;
    table.ga += goalsAgainst;
    if (goalsFor > goalsAgainst) { table.wins++; table.points += 3; }
    else if (goalsFor === goalsAgainst) { table.draws++; table.points++; }
    else table.losses++;
  }

  function recordSquadStats(squad, goalsFor) {
    squad.forEach((player) => { player.appearances++; player.form = clamp(player.form + (Math.random() * .5 - .2), 5, 9.8); });
    if (goalsFor > 0) {
      for (let goal = 0; goal < goalsFor; goal++) {
        const scorer = squad[Math.random() < .55 ? 9 : Math.floor(Math.random() * squad.length)];
        scorer.goals++;
        scorer.form = clamp(scorer.form + .25, 5, 10);
      }
      if (goalsFor > 1 && Math.random() < .45) {
        const assister = squad[Math.floor(Math.random() * squad.length)];
        assister.assists++;
      }
    }
  }

  function createPlayerOffer() {
    const player = currentPlayer();
    const alreadyBidding = new Set(state.offers.map((offer) => offer.clubId));
    const interested = clubs
      .filter((club) => club.id !== currentClub().id && !alreadyBidding.has(club.id) && club.level >= player.rating - 14)
      .sort(() => Math.random() - .5);
    state.lastOfferMatchday = state.week;
    const interestChance = clamp(.35 + (player.form - 6.5) * .2 + (player.rating - 70) * .005, .25, .85);
    if (interested.length < 2 || Math.random() > interestChance) return false;
    const count = Math.min(interested.length, 2 + Math.floor(Math.random() * 3));
    for (const target of interested.slice(0, count)) {
      const offerRate = 1.1 + (target.level - 70) * .005 + Math.random() * .1 + (player.form - 7) * .015;
      const wage = Math.max(player.wage + 5, Math.round((player.wage * offerRate) / 5) * 5);
      state.offers.push({ clubId: target.id, wage, years: 2, rounds: 1, expiresAt: state.week + 3 });
    }
    state.offers.sort((a, b) => b.wage - a.wage);
    return true;
  }

  function progressPlayerBids(matchday) {
    const active = state.offers.filter((offer) => matchday <= offer.expiresAt);
    let changed = active.length !== state.offers.length;
    state.offers = active;
    if (state.offers.length) {
      for (const offer of state.offers) {
        if (offer.rounds < 6 && Math.random() < clamp(.38 + (currentPlayer().form - 6.5) * .08, .2, .75)) {
          const bump = 5 * (1 + Math.floor(Math.random() * 2));
          offer.wage = Math.min(500, offer.wage + bump);
          offer.rounds++;
          offer.expiresAt = matchday + 3;
          changed = true;
        }
      }
      state.offers.sort((a, b) => b.wage - a.wage);
      return changed;
    }
    if (matchday - state.lastOfferMatchday >= 3) return createPlayerOffer();
    return changed;
  }

  function finishSeason() {
    const club = currentClub();
    const table = teamState(club.id);
    const position = positionInLeague(club.id);
    const finalPositions = new Map(clubs.map((teamClub) => [teamClub.id, positionInLeague(teamClub.id)]));
    state.newSeasonNotice = {
      year: state.year + 1,
      season: state.season + 1,
      league: club.league,
      position,
      points: table.points,
      champion: position === 1
    };
    state.season++;
    state.year++;
    state.week = 1;
    state.lastOfferMatchday = 0;
    state.europeResults = [];
    state.cupTables = {};
    state.cupEntrants = seasonCupEntrants();
    for (const teamClub of clubs) {
      const previous = teamState(teamClub.id);
      const previousPosition = finalPositions.get(teamClub.id);
      state.teams[teamClub.id] = {
        played: 0, wins: 0, draws: 0, losses: 0, gf: 0, ga: 0, points: 0,
        morale: clamp(previous.morale + (previousPosition <= 2 ? 5 : previousPosition === 4 ? -4 : 0), 50, 95)
      };
      for (const player of roster(teamClub.id)) {
        player.age = Math.min(40, player.age + 1);
        if (player.age <= 23) player.rating = Math.min(player.potential, player.rating + 1);
        else if (player.age >= 33) player.rating = Math.max(60, player.rating - 1);
        player.form = 6.8;
      }
    }
  }

  function advanceWeek() {
    const previousWeek = state.week;
    state.newSeasonNotice = null;
    const result = simulateMatch();
    const biddingChanged = state.mode === "player" ? progressPlayerBids(previousWeek) : false;
    if (previousWeek === 30) finishSeason();
    else state.week++;
    state.page = "overview";
    save();
    render();
    showToast(previousWeek === 30
      ? `Season ${state.season} begins in ${state.year}! Your 30-match season is complete.`
      : `${result.club.name} ${result.goalsFor} – ${result.goalsAgainst} ${result.opponent.name} · Matchday ${previousWeek} complete`);
    if (state.mode === "player" && biddingChanged && state.offers.length) {
      const offer = state.offers[0];
      setTimeout(() => {
        if (!state.pendingOffer && state.offers.includes(offer)) {
          offer.index = state.offers.indexOf(offer);
          state.pendingOffer = offer;
          save();
          render();
        }
      }, 400);
    }
  }

  function saveWages() {
    const inputs = [...document.querySelectorAll("[data-wage]")];
    const changes = inputs.map((input) => ({ player: playerById(input.dataset.wage), value: Number(input.value) }));
    if (changes.some(({ player, value }) => !player || !Number.isFinite(value) || value < 5 || value > 500)) {
      showToast("Wages must be between €5k and €500k per week.");
      return;
    }
    const total = changes.reduce((sum, item) => sum + item.value, 0);
    if (total > Number(currentClub().budget)) {
      showToast(`Wage budget exceeded. Total must be at most €${currentClub().budget}k per week.`);
      return;
    }
    changes.forEach(({ player, value }) => { player.wage = Math.round(value / 5) * 5; });
    save();
    render();
    showToast("Player wage changes saved.");
  }

  function reviewOffer(index) {
    const offer = state.offers[index];
    if (!offer) return;
    offer.index = index;
    state.pendingOffer = offer;
    save();
    render();
  }
  function resolveOffer(index, accept) {
    const offer = state.offers[index];
    if (!offer) return;
    if (accept) {
      const oldClub = currentClub();
      const player = currentPlayer();
      const target = clubById(offer.clubId);
      const oldRoster = roster(oldClub.id);
      const playerIndex = oldRoster.findIndex((item) => item.id === player.id);
      if (playerIndex >= 0) {
        oldRoster.splice(playerIndex, 1);
        const targetRoster = roster(target.id);
        const displacedIndex = targetRoster.findIndex((item) => item.position === player.position);
        if (displacedIndex >= 0) oldRoster.push(targetRoster.splice(displacedIndex, 1)[0]);
        player.wage = offer.wage;
        targetRoster.push(player);
        state.clubId = target.id;
        state.managerWage = null;
      }
      showToast(`Contract accepted. Welcome to ${target.name}!`);
    } else showToast("You stayed with your current club.");
    if (accept) state.offers = [];
    else state.offers.splice(index, 1);
    state.pendingOffer = null;
    save();
    render();
  }

  app.addEventListener("change", (event) => {
    if (event.target.id === "club-choice") {
      selectedClubId = event.target.value;
      selectedPlayerId = roster(selectedClubId).find((player) => player.position === "ST")?.id || roster(selectedClubId)[0]?.id;
      renderSetup();
    }
    if (event.target.id === "player-choice") selectedPlayerId = event.target.value;
  });
  app.addEventListener("click", (event) => {
    const button = event.target.closest("[data-action]");
    if (!button) return;
    const action = button.dataset.action;
    if (action === "mode") {
      selectedMode = button.dataset.mode;
      selectedPlayerId = roster(selectedClubId).find((player) => player.position === "ST")?.id || roster(selectedClubId)[0]?.id;
      renderSetup();
    }
    if (action === "start-career") startCareer();
    if (action === "navigate") { state.page = button.dataset.page; save(); render(); }
    if (action === "go-overview") { event.preventDefault(); if (state) { state.page = "overview"; save(); render(); } }
    if (action === "new-career") { if (confirm("Start a new career? Your current career save will be replaced.")) { state = null; localStorage.removeItem("pro-football-save"); renderSetup(); } }
    if (action === "advance") advanceWeek();
    if (action === "save-wages") saveWages();
    if (action === "consider-offer") reviewOffer(Number(button.dataset.index));
    if (action === "accept-offer") resolveOffer(Number(button.dataset.index), true);
    if (action === "decline-offer") resolveOffer(Number(button.dataset.index), false);
    if (action === "close-offer") { state.pendingOffer = null; save(); render(); }
  });
  render();
})();
