# Leaf Storm

A toon leaf-blower game in a single HTML file, built with Three.js.

Blow, suck and shoot leaves onto your tarp before time runs out, and race your neighbour Hank for the cleanest yard. Six places with three levels each: City Park, Market Square, Suburbs, Old Estate, Schoolyard and Cemetery. You learn the tools one by one: blower, suck and shoot, the horn, and finally the vacuum cart.

## Play

- **Locally:** open `index.html` in a modern browser.
- **Online:** turn on GitHub Pages for this repo (Settings → Pages → branch `main`, folder `/`).

Your progress and coins are saved in your browser.

## What's in the game

- **The race:** beat Hank to unlock the next level; beat him by 25% or 50% for more stars.
- **Place rules:** storm gusts on Market Square, wet leaves in the Suburbs.
- **Duels:** every third level (from Market Square on) gives Hank his own trick.
- **Big pile:** half way through a round a heap drops in the middle. First come, first served.
- **Horn:** scares off dogs and kids, and makes a loaded Hank drop his leaves.
- **Daily challenge:** one level with a twist, a new one every day, with a coin reward and a day streak.

## Project structure

The game ships as one self-contained `index.html`, so it also runs straight from disk. That file is **built** from the sources in `src/`. Edit those, not `index.html`.

```
src/
  index.html          page layout (menu, HUD, shop, end screen) with @style/@script markers
  style.css
  js/                 joined in name order into one module script
    01-config.js      constants, places and levels, upgrades
    02-scene.js       park shape, renderer, scene helpers
    03-park.js        ground, lawn, fountain, beds, water, tarps, trees
    04-city.js        the city and life around the park
    05-people.js      groundskeeper, dogs, joggers
    06-hank.js        Hank, the rival, and his tactics
    07-critters.js    trash, kids, pigeons, leaf setup
    08-state-input-audio.js
    09-ui.js          menu, shop, banners, end screen, progress
    10-play.js        player, horn, blowing, sucking, leaves, camera
    11-carts.js       the leaf buggy and the ride-on vacuum
    12-extras.js      ghosts, animals, football, loose props, duels, big pile,
                      music, daily challenge
    13-levels-loop.js level variations, weather, night, main loop
build.js              builds index.html from src/
```

After changing anything in `src/`, rebuild with Node (no dependencies):

```
node build.js
```

The files share one scope, so their order matters: code may only use top-level values from files that come before it.

## Controls

**Desktop**
- WASD or arrow keys: walk
- Hold left mouse: blow
- Quick click or space: honk
- Hold E: suck
- Right mouse, let go: shoot
- F: hop in or out of the cart
- P or Esc: pause (music can be turned off there)

**Touch**
- Left thumb: walk
- Hold right thumb: blow
- Quick tap: honk
- Hold the suck button: suck
- Drag from the suck button and let go: shoot
- Tap "Hop in": use the cart
- Pause button: pause, restart, menu, music on or off
