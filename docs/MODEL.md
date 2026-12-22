# Model documentation

This document describes the mathematics behind `index.html`. The simulator is an **educational** within-host model. Parameters are stylised and were tuned to reproduce published benchmarks qualitatively, not fitted to patient data.

## State variables

| Symbol | Meaning | Unit |
|---|---|---|
| `T` | Activated CD4+ target cells (uninfected) | cells/µL |
| `I`, `Ir` | Productively infected cells: wild-type, drug-resistant | cells/µL |
| `L` | Latently infected reservoir (wild-type) | cells/µL (displayed as % of peak) |
| `V`, `Vr` | Free virus: wild-type, resistant | RNA copies/mL |
| `H` | Immune reserve, from 0.02 (exhausted) to 1 (intact) | dimensionless |

Reported **CD4 count** = `T + I + Ir + (1 − τ)·CD4₀·H`, where `τ = 0.5` is the fraction of CD4 cells that are activated targets and `CD4₀` is the baseline CD4 count. The quiescent pool `(1 − τ)·CD4₀·H` is what declines slowly over years.

## Equations

Target-cell model after Perelson et al. (1993) and Nowak & Bangham (1996), extended with latency, a resistant strain, CTL control and a slow immune-reserve variable.

```
infW = k·(1 − εW)·V·T                 infection by wild-type virus
infR = k·fit·(1 − εR)·Vr·T            infection by resistant virus (fitness cost: fit = 0.85)

dT/dt  = λ − d·T − infW − infR
dI/dt  = infW·(1−μ)(1−f) − δeff·I + ξ·L
dIr/dt = infR + infW·μ(1−f) − δeff·Ir
dL/dt  = infW·(1−μ)·f − (aL + ξ)·L
dV/dt  = 1000·p·I  − c·V
dVr/dt = 1000·p·Ir − c·Vr
dH/dt  = −η·max(0, log10(V+Vr+1) − 1.5)·H + ρ·(1 − H)/(1 + (V+Vr+1)/200)
```

**CTL control** is a time-dependent increase in infected-cell death, weakened as immune reserve falls:

```
ctl(t) = 1 / (1 + exp(−(t − 35)/8))            t in days
δeff   = δ·(1 + (m − 1)·ctl(t)·H³)
```

**Antiretroviral therapy** reduces infectivity. Efficacy depends on the regimen's potency, its sensitivity to missed doses and adherence `a`:

```
εW = pot · a^q           εR = εW · rf
```

| Regimen | `pot` | `q` | `μ` (mutation to resistant) | `rf` (efficacy vs resistant virus) |
|---|---|---|---|---|
| DTG-based (TLD, WHO first-line) | 1.0 | 1.5 | 1e-6 | 0.9 |
| NNRTI-based (EFV/TDF/3TC) | 0.995 | 3.5 | 3e-4 | 0.1 |
| Two NRTIs only (sub-optimal) | 0.25 | 1.0 | 1e-3 | 0.2 |

High `q` means efficacy falls quickly when doses are missed. Low `rf` means a single mutation largely defeats the drug (low genetic barrier). Without ART, `μ = 1e-5`.

Treatment interruption sets `ε = 0` for the chosen window.

## Parameters

| Symbol | Value | Notes |
|---|---|---|
| `d` | 0.06 /day | Target-cell death rate |
| `δ` | 0.4 /day | Infected-cell death rate before CTL |
| `c` | 23 /day | Virion clearance (Perelson) |
| `R₀` | 4.5 | Basic reproduction number before immune control |
| `m` | 3.5 | Maximum CTL multiplier on infected-cell death; `Re = R₀/m ≈ 1.3` |
| `f` | 0.0002 | Fraction of infections that become latent |
| `aL`, `ξ` | 1.3e-4, 3e-4 /day | Latent cell death and reactivation; total gives a 44-month half-life |
| `η` | 1.35e-4 /day × speed | Immune-reserve loss rate (progression-speed slider multiplies this) |
| `ρ` | 1.2e-4 /day | Immune-reserve recovery on suppressive ART |
| `p`, `k` | calibrated | Chosen at run time so the untreated plateau at 6–12 months equals the chosen set-point |

Integration: forward Euler, `dt = 0.02 day`, output every 5 days, 15 years.

## Calibration and validation

Run `node validation/audit.js` to compare the model with published data. Current results:

| Benchmark | Published | Model | |
|---|---|---|---|
| Years until CD4 < 500 / 350 / 200 (untreated) | ≈3.3 / 6.0 / 11.5 | 2.4 / 4.9 / 12.0 | partial |
| Acute peak timing | 21–28 days | 20 days | ok |
| Acute peak viral load | ≈10⁶·⁷ | ≈10⁵·⁷ | **deviates** |
| Set-point equals slider | n/a | yes | ok |
| CD4 gain, year 1 after late ART | ≈ +165 | ≈ +290 | **deviates** |
| Rebound ≥ 1000 copies/mL after stopping ART | median 22 d (13–230) | ≈15 d | ok |
| Reservoir ratio after 4 further years on ART | 0.53 | 0.53 | ok |
| Resistance at 60% adherence on NNRTI | emerges | emerges | ok |
| DTG at 95% adherence | suppresses | suppresses | ok |

## Known limitations

1. A target-cell model cannot reproduce the full height of the acute viral peak.
2. CD4 recovery after ART is faster than observed, especially for late presenters.
3. CD4 decline is smooth; real decline is noisy and person-specific.
4. Untreated set-point drifts upward faster than in cohorts.
5. No CD4 percentage, CD8 cells, CD4:CD8 ratio, co-infections (TB, hepatitis), mortality or age/sex effects.
6. Reservoir is in model units, not HIV DNA per million cells.
7. Regional differences exist (cohort data show faster progression in Asian cohorts); use the progression-speed slider.

## References

- Perelson AS, et al. Dynamics of HIV infection of CD4+ T cells. *Math Biosci* 1993;114:81–125.
- Nowak MA, Bangham CRM. Population dynamics of immune responses to persistent viruses. *Science* 1996;272:74–79.
- Perelson AS, Ribeiro RM. Modeling the within-host dynamics of HIV infection. *BMC Biol* 2013;11:96.
- Cori A, et al. CD4+ cell dynamics in untreated HIV-1 infection. 2015.
- Mangal TD, et al. Joint estimation of CD4+ cell progression and survival in untreated individuals with HIV-1 infection. *AIDS* 2017;31:1073–1082.
- RV217 acute HIV-1 infection cohort. *N Engl J Med* 2016 (viral-load dynamics in acute infection).
- ACTG A5345 analytic treatment interruption study (median rebound 22 days).
- Siliciano JD, et al. Long-term follow-up studies confirm the stability of the latent reservoir for HIV-1 in resting CD4+ T cells. *Nat Med* 2003;9:727–728.
- WHO consolidated guidelines on HIV: advanced HIV disease (CD4 < 200 or stage 3/4).
- WHO / UNAIDS Pakistan World AIDS Day 2025 briefing.
