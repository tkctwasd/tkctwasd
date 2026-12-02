<div align="center">

<img width="100%" alt="Nguyen Minh Dong — Unity Mobile Game Developer" src="https://raw.githubusercontent.com/tkctwasd/tkctwasd/main/assets/banner.svg" />

<br/>

<a href="https://tkctwasd.github.io/tkctwasd/">
  <img alt="Portfolio" src="https://img.shields.io/badge/Portfolio-tkctwasd.github.io-35c1f1?style=for-the-badge&logo=googlechrome&logoColor=0a1020&labelColor=0a1020" />
</a>
<a href="mailto:dongnm@wasdmobile.com">
  <img alt="Email" src="https://img.shields.io/badge/Email-dongnm@wasdmobile.com-5ce07a?style=for-the-badge&logo=gmail&logoColor=white&labelColor=0a1020" />
</a>
<a href="https://github.com/tkctwasd?tab=repositories">
  <img alt="Repositories" src="https://img.shields.io/badge/Repositories-explore-0078d4?style=for-the-badge&logo=github&logoColor=white&labelColor=0a1020" />
</a>

<br/><br/>

<img alt="Profile views" src="https://komarev.com/ghpvc/?username=tkctwasd&style=flat-square&color=35c1f1&label=profile+views" />
<img alt="Engine" src="https://img.shields.io/badge/engine-Unity%206%20·%202022.3-35c1f1?style=flat-square" />
<img alt="Location" src="https://img.shields.io/badge/based%20in-Vietnam-5ce07a?style=flat-square" />
<br/>
<a href="https://github.com/tkctwasd/tkctwasd/actions/workflows/pages.yml"><img alt="Deploy portfolio" src="https://github.com/tkctwasd/tkctwasd/actions/workflows/pages.yml/badge.svg" /></a>
<a href="https://github.com/tkctwasd/tkctwasd/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/tkctwasd/tkctwasd/actions/workflows/ci.yml/badge.svg" /></a>
<a href="https://github.com/tkctwasd/tkctwasd/actions/workflows/stats.yml"><img alt="Profile stats" src="https://github.com/tkctwasd/tkctwasd/actions/workflows/stats.yml/badge.svg" /></a>

</div>

---

## Hi, I'm Dong 👋

I make **casual mobile games in Unity** for iOS and Android. A new game rarely starts from an
empty project: I clone the latest one, strip its content, keep the framework, and build the
new mode on top. When the reference is a Roblox game, an AI-driven pipeline I built measures
it, translates the Luau and helps rebuild it in Unity.

Most of my week goes into making **the next game cheaper to build** than the last one.

```csharp
public sealed class Wasd : MonoBehaviour
{
    public string   Role      => "Unity Mobile Game Developer";
    public string[] Platforms => new[] { "iOS", "Android" };
    public string[] Pipeline  => new[] { "analyze", "measure", "translate", "build", "ship", "remember" };

    void Start()
    {
        var game = Project.CloneLatest().StripContent().KeepFramework();
        while (!game.IsShipped) game.Build(AI.Assist);
    }
}
```

<details>
<summary><b>🇻🇳 Đọc bằng tiếng Việt</b></summary>

<br/>

Mình là **Nguyễn Minh Đông**, làm **game mobile casual bằng Unity** cho iOS và Android.
Game mới hiếm khi bắt đầu từ project trống: mình clone game mới nhất, dọn nội dung cũ, giữ
framework và dựng mode mới lên trên. Khi game tham khảo là một game Roblox, có một pipeline
AI tự xây để đo game gốc, chuyển mã Luau và hỗ trợ dựng lại trong Unity.

**Mình làm gì:**

- **Game** — casual / hyper-casual trên Unity 6 và 2022.3, URP, physics & ragdoll, bot AI, nhiều mode trong một game
- **Framework 4 tầng** — package UPM → `_CORE` → `_ROOT/Script` → `_MODES`, phụ thuộc một chiều, tính năng tốt được đưa xuống framework cho game sau
- **Port Roblox → Unity** — phân tích (GO / NO-GO, GDD), đo số liệu game gốc, chuyển Luau → C#, dựng lại và đối chiếu hai bên
- **Monetization** — AppLovin MAX, Unity IAP v5, Firebase Analytics / Remote Config, Adjust / AppsFlyer, playable ads với Luna
- **Tool & AI** — bộ skill Claude Code, MCP server làm kho nhớ, Port Studio, extension VS Code `luau2unity`

**Liên hệ:** [dongnm@wasdmobile.com](mailto:dongnm@wasdmobile.com) ·
[Portfolio](https://tkctwasd.github.io/tkctwasd/)

</details>

---

## 🎮 Games

| Title | Year | Engine | Notes |
| :-- | :-- | :-- | :-- |
| **Master Escape: Prison Obby** | 2025 | Unity 2022.3 | Obby-style prison break, one-thumb controls |
| **Cheese Exit: Run Multi-mode** | 2025 – 26 | Unity 2022.3 | Escape runner, then a multi-mode update: nine maps + a Steal Egg mode |
| **Smash Egg: Run N Collect** | 2026 | Unity 6 | Animal line · the current template every new project is cloned from |
| **Hyper Ragdoll** | 2026 | Unity 6 | 🟡 In development · physics-driven ragdoll action |
| **Throw Food For Animals** | 2026 | Unity 6 | 🟡 In development · next title in the Animal line |

Plus **playable ads** cut from the same games with Luna Playable.

---

## 🏭 How a game gets made

```
 analyze ──► measure ──► translate ──► build ──► ship ──► remember ─┐
    ▲                                                               │
    └───────────────── the next game starts here ◄──────────────────┘
```

| Stage | What happens | Tool |
| :-- | :-- | :-- |
| **Analyze** | Pull a Roblox game's numbers, write market docs and a GO / NO-GO call, then the mobile GDD | `bot-analytics` agent |
| **Measure** | Inspect the live reference — scene tree, scripts, remotes, real speeds and costs | [roblox-executor-mcp](https://github.com/tkctwasd/roblox-executor-mcp) |
| **Translate** | Luau → C# skeleton that keeps structure and comments, maps Roblox APIs, marks TODOs | `luau2unity` (VS Code + CLI) |
| **Build** | Clone the latest game, keep the framework, build the new mode; Claude drives the Editor | [unity-mcp](https://github.com/tkctwasd/unity-mcp) |
| **Ship** | Ads, IAP, analytics, remote config and revenue tracking from one package | [monetization package](https://github.com/tkctwasd/com.mjgame.nmd.nkl.20.monetization) |
| **Remember** | Patterns, pitfalls and rules go into a scored knowledge base for the next port | `mcp-memory` |

---

## 🧱 One framework, four layers

Dependencies point one way only — a layer never knows about the one above it, so a feature
proven in one game can be promoted down and reused by the next.

| Layer | Path | Holds |
| :-- | :-- | :-- |
| 4 · Game modes | `_MODES/` | What makes this game this game. Thrown away on clone |
| 3 · Shared game layer | `_ROOT/Script/` | Player modules, bot & enemy AI, maps, tutorial, boosters, UI modes |
| 2 · Core | `_CORE/` | Only what ~80% of game types need: save, UI, pooling, FSM, audio, camera, joystick |
| 1 · Packages | UPM | Locked infrastructure, versioned, never references gameplay |

---

## 🛠️ Stack

<div align="center">

<img alt="Engine and languages" src="https://skillicons.dev/icons?i=unity,cs,python,lua,nodejs,vue,git,github&theme=dark" />
<br/>
<img alt="Tools and services" src="https://skillicons.dev/icons?i=firebase,githubactions,vscode,visualstudio,blender,mongodb,figma,windows&theme=dark" />

</div>

| | |
| :-- | :-- |
| **Engine** | Unity 6 · Unity 2022.3 · URP · C# · IL2CPP · Physics & ragdoll · Animator · Input System |
| **Ship & grow** | AppLovin MAX · Unity IAP v5 · Firebase Analytics & Remote Config · Adjust · AppsFlyer · Luna Playable |
| **Tooling & AI** | Claude Code skills · MCP (Unity, Roblox, Blender) · Python · Node.js · VS Code extensions · GitHub Actions |
| **Also** | Luau / Roblox · Vue 3 · Express · MongoDB |

---

## 📊 GitHub in numbers

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/tkctwasd/tkctwasd/main/assets/generated/overview-dark.svg" />
  <img width="100%" alt="GitHub stats: contributions, languages and activity" src="https://raw.githubusercontent.com/tkctwasd/tkctwasd/main/assets/generated/overview-light.svg" />
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/tkctwasd/tkctwasd/output/snake-dark.svg" />
  <img width="100%" alt="Snake eating the contribution graph" src="https://raw.githubusercontent.com/tkctwasd/tkctwasd/output/snake.svg" />
</picture>

<sub>Rendered daily from the GitHub GraphQL API by <a href=".github/workflows/stats.yml"><code>stats.yml</code></a> and <a href=".github/workflows/snake.yml"><code>snake.yml</code></a> — self-hosted, no third-party card service.</sub>

---

## 📌 Public repositories

| Repository | What it is |
| :-- | :-- |
| [**com.mjgame.nmd.nkl.20**](https://github.com/tkctwasd/com.mjgame.nmd.nkl.20) | Core UPM package behind every game — UI, modular save (`DataModule`), pooling, FSM, audio, camera, joystick, indicators, Editor tools |
| [**com.mjgame.nmd.nkl.20.monetization**](https://github.com/tkctwasd/com.mjgame.nmd.nkl.20.monetization) | AppLovin MAX ads, Unity IAP v5, Firebase Analytics / Remote Config, Adjust / AppsFlyer revenue tracking, in-app review |
| [**unity-mcp**](https://github.com/tkctwasd/unity-mcp) <sub>fork</sub> | Lets an AI assistant drive the Unity Editor — the build/test half of my daily loop |
| [**roblox-executor-mcp**](https://github.com/tkctwasd/roblox-executor-mcp) <sub>fork</sub> | MCP server for inspecting live Roblox clients when measuring a reference game |
| [**com.app.mymusic**](https://github.com/tkctwasd/com.app.mymusic) | Side project: personal music PWA with a “Studio” UI that recolours from the cover art (Vue 3 + Express) |

---

<div align="center">

### Got a game to build or port?

<a href="https://tkctwasd.github.io/tkctwasd/">
  <img alt="Open portfolio" src="https://img.shields.io/badge/→%20tkctwasd.github.io/tkctwasd-35c1f1?style=for-the-badge&labelColor=0a1020" />
</a>

<br/>

<img width="100%" alt="" src="https://raw.githubusercontent.com/tkctwasd/tkctwasd/main/assets/footer.svg" />

</div>
