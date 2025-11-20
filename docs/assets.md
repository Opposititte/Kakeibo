## Assets Guidance

- **Icons**: baseline icons live in `public/`. For high-resolution exports store optimized PNG/SVG variants here and keep source design files in design tooling.
- **Datasets & transcripts**: track curated anonymized samples under `assets/`; document provenance and refresh cadence.
- **Oversized files**: store externally (e.g. cloud bucket). Record download instructions and checksum in this document when new assets are added.

### 2025-11-20 App Icon

- Source PNG copied from user delivery: `assets/icons/app-icon-source.png` (768x768, dark gradient with cyan growth chart).
- Generated runtime icons with Pillow: `public/icon-512.png`, `public/icon-192.png`, plus favicons `public/favicon.png` (64px) and `public/favicon-32.png`. Re-run  
  `python -c "from pathlib import Path; from PIL import Image, Image as _Image; base=Path('assets/icons/app-icon-source.png'); img=Image.open(base).convert('RGBA'); specs=[(512,'public/icon-512.png'),(192,'public/icon-192.png'),(64,'public/favicon.png'),(32,'public/favicon-32.png')]; [img.resize((s,s), Image.Resampling.LANCZOS).save(Path(p)) for s,p in specs]"`  
  after editing the source to refresh all outputs.
