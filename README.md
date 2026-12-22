c# HIV Within-Host Simulator

**An interactive, in-browser immunology simulator showing how HIV destroys CD4 cells, how antiretroviral therapy (ART) stops it, and how poor adherence, late diagnosis and treatment interruption change the outcome.**

[**▶ Live demo**](https://DuaZahidBiotech.github.io/hiv-within-host-simulator/) · [Model documentation](docs/MODEL.md) · [Validation](#validation)

![Screenshot of the simulator](docs/screenshot.png)

## Why this exists

Most HIV teaching material is static: slides, charts, a diagram of the life cycle. This project lets you **change the patient and watch the immune system respond**. It started as a university immunology project (International Islamic University, Islamabad) and is designed to be useful to patients, clinicians and students at once.

## Features

- **Within-host model** with CD4 target cells, infected cells, latent reservoir, free virus, CTL control, a slow immune-reserve variable, and wild-type and drug-resistant virus
- **Treatment controls:** regimen (DTG-based first-line, NNRTI-based, sub-optimal dual NRTI), ART start time, adherence (20–100%) and treatment interruption
- **Patient factors:** baseline CD4, viral set-point and progression speed
- **Six presets:** untreated natural history, early ART, late presenter, poor adherence leading to resistance, treatment interruption, rapid progressor
- **Three audience views** that explain the same simulation differently:
  - *Patient*: plain-language messages, including U=U (undetectable = untransmittable)
  - *Clinician*: CD4 risk bands, WHO thresholds, monitoring and prophylaxis prompts, resistance alerts
  - *Student*: compartment values, mechanisms and equations
- **Timeline playback**, CSV export, dark mode, responsive layout
- **WHO thresholds built in:** advanced HIV disease (CD4 < 200), cryptococcal antigen screening (CD4 < 100), treatment failure (two viral loads ≥ 1000 copies/mL), U=U (< 200 copies/mL)
- **Pakistan context panel:** the 2024 care cascade (21% know their status, 16% on treatment, 7% virally suppressed)
- **Zero dependencies.** One HTML file, works offline, no build step

## Quick start

```bash
git clone https://github.com/DuaZahidBiotech/hiv-within-host-simulator.git
cd hiv-within-host-simulator
# open index.html in any modern browser
```

Or serve it locally: `python3 -m http.server 8000` and visit `http://localhost:8000`.

### Deploy on GitHub Pages

1. Push the repository to GitHub.
2. Go to **Settings → Pages**.
3. Under *Build and deployment*, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
4. After a minute the site is live at `https://DuaZahidBiotech.github.io/hiv-within-host-simulator/`.

## What to try

| Preset | What it shows |
|---|---|
| Untreated natural history | CD4 falls below 200 after roughly 12 years while viral load rises as immune control fails |
| Early ART (DTG) | Virus becomes undetectable within months and CD4 recovers to near-normal |
| Late presenter | Starting ART at CD4 below 200 still works but recovery is slower and less complete |
| Poor adherence → resistance | At 60% adherence on an NNRTI regimen, resistant virus takes over and treatment fails |
| Treatment interruption | Virus rebounds within weeks because the latent reservoir survives ART |
| Rapid progressor | Same infection, faster immune decline |

Drag the timeline slider or press **Play** to watch it unfold. Switch between the Patient, Clinician and Student views to see the same moment explained three ways.

## The model

A target-cell viral dynamics model (Perelson 1993; Nowak & Bangham 1996) extended with latency, resistance, CTL control and a slow immune-reserve variable that explains multi-year CD4 decline:

```
dT/dt  = λ − dT − kVT
dI/dt  = kVT − δeff·I + ξL
dV/dt  = pI − cV
```

Full equations, parameters and regimen settings are in [`docs/MODEL.md`](docs/MODEL.md).

## Validation

The model is compared with published HIV data using a script you can run yourself:

```bash
node validation/audit.js
```

| Benchmark | Published | Model |
|---|---|---|
| Years with CD4 > 500 / > 350 / > 200 (untreated) | ≈3.3 / 6.0 / 11.5 | 2.4 / 4.9 / 12.0 |
| Acute peak timing | 21–28 days | 20 days |
| Acute peak viral load | ≈10⁶·⁷ copies/mL | ≈10⁵·⁷ |
| Viral rebound after stopping ART | median 22 days (13–230) | ≈15 days |
| Latent reservoir decay on ART | half-life ≈44 months | 44 months |
| CD4 gain in year 1 after late ART start | ≈ +165 cells/µL | ≈ +290 |
| NNRTI resistance at 60% adherence | emerges | emerges |

Eight of eleven benchmarks pass. Three deviate and are documented below rather than hidden.

## Known limitations

- The acute viral peak is about one log lower than in patients.
- CD4 recovery on ART is faster than observed, especially for late presenters.
- CD4 decline is smooth; real decline varies a great deal between individuals.
- No CD4 percentage, CD8 cells, TB or other co-infections, mortality, age or sex effects.
- Parameters are stylised, **not fitted to patient data**.

## Medical disclaimer

This is an **educational tool**. It is not a medical device and must not be used for diagnosis, prognosis or treatment decisions. Anyone concerned about HIV should speak to a healthcare professional and get tested. HIV is treatable, and people on effective treatment with an undetectable viral load cannot pass HIV to partners.

## Repository structure

```
hiv-within-host-simulator/
├── index.html          # the complete app (model + interface, no dependencies)
├── docs/
│   ├── MODEL.md        # equations, parameters, limitations, references
│   └── screenshot.png
├── validation/
│   └── audit.js        # benchmarks the model against published data
├── CITATION.cff
├── LICENSE
└── README.md
```

## Contributing

Issues and pull requests are welcome, especially:

- better-calibrated parameters with cited sources
- a CD4 recovery fix, or a stochastic version for individual variability
- translations (Urdu, Arabic and others)
- additional regimens or pediatric parameters

Run `node validation/audit.js` before submitting changes to the model.

## Data sources and references

- Perelson AS, Ribeiro RM. *BMC Biol* 2013;11:96 · Perelson AS, et al. *Math Biosci* 1993;114:81
- Cori A, et al. CD4+ dynamics in untreated HIV-1 infection, 2015 · Mangal TD, et al. *AIDS* 2017;31:1073
- RV217 acute infection cohort, *NEJM* 2016 · ACTG A5345 treatment interruption study
- Siliciano JD, et al. *Nat Med* 2003;9:727
- WHO consolidated HIV guidelines (advanced HIV disease)
- WHO / UNAIDS Pakistan World AIDS Day 2025 briefing. Estimates of people living with HIV in Pakistan vary between sources (about 350,000 to 417,000) and some experts question the modelled figures

Complete list in [`docs/MODEL.md`](docs/MODEL.md).

## Citation

See [`CITATION.cff`](CITATION.cff), or use GitHub's **Cite this repository** button.

## License

[MIT](LICENSE) © 2026 Dua Zahid

## Acknowledgements

Built as an immunology course project at the International Islamic University, Islamabad.
