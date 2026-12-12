# Lumencarta Importer

A module for Foundry VTT V14. It imports scenes made with
[Lumencarta](https://github.com/MrTheBino/Lumencarta), a free editor for battle maps: one Foundry
scene with a level for every floor, including its image, walls, doors, windows, lights and stairs.

## Install

1. In Foundry, open **Add-on Modules → Install Module**.
2. Paste this address into **Manifest URL** and click **Install**:

   ```text
   https://github.com/MrTheBino/lumencarta-importer/releases/latest/download/module.json
   ```

3. Enable "Lumencarta Importer" in your world's module settings.

## Import a scene

1. In Lumencarta: **File → Export…**, format "Foundry scene with levels (.lcscene)".
2. In Foundry, as a gamemaster: open the Scenes directory, click **Import Lumencarta scene** and
   choose the file.

The images go to `Data/lumencarta/<scene-id>/`. Every import creates a new scene, so importing the
same file twice gives you two.

Lumencarta's other Foundry format, Universal VTT (`.dd2vtt`), does not need this module.

## Problems

Please open an [issue](https://github.com/MrTheBino/lumencarta-importer/issues) with your Foundry
version and the message you saw. Please do not attach scenes with purchased artwork.

## Development

Plain JavaScript, no build step: clone the repository into Foundry's `Data/modules/` as
`lumencarta-importer` and reload the world after a change. Node.js 24 or newer is only needed for
the checks.

```bash
npm install
npm run check              # formatting, types, tests
npm run build              # dist/: the zip and module.json of a release
npm run version:set 0.2.0  # then commit and push the tag v0.2.0: GitHub builds a draft release
```

The scene format is described in
[Lumencarta's scene-format.md](https://github.com/MrTheBino/Lumencarta/blob/main/docs/scene-format.md).
The tests read `test/fixtures/house.lcscene`, a package written by Lumencarta; a new format version
needs a new one.

## License

[MIT](LICENSE)
