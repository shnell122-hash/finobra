import React from 'react';
import SectionWrapper from '../components/SectionWrapper';
import MermaidDiagram from '../components/MermaidDiagram';
import { C, F, st } from '../tokens';

const CHART = `flowchart TB
  subgraph ING["AGENTE DE INGESTA"]
    direction TB
    DOCS["Documentos del trabajador<br/>NSS · INE · CSF · Comprobante de domicilio"]
    OCR["Clasificacion + extraccion<br/>(Gemini Flash / OCR)"]
    DOCS --> OCR
  end

  subgraph D1["DOLOR 1 · CODIGO POSTAL (CFDI 4.0)"]
    direction TB
    CRUCE["Cruce de fuentes<br/>APIs · Scraping · Padron · Docs de obra"]
    CP["Determinacion del C.P. vigente"]
    CSF["C.P. asociado a la<br/>Constancia de Situacion Fiscal"]
    CRUCE --> CP --> CSF
  end

  subgraph NOM["NOMINA Y TIMBRADO"]
    direction TB
    CALC["Calculo de nomina"]
    TIMB["Timbrado CFDI 4.0<br/>(resuelto con Pakey)"]
    CALC --> TIMB
  end

  subgraph D2["DOLOR 2 · CUOTAS OBRERO-PATRONALES"]
    direction TB
    COP["Generacion de COP"]
    RT["Control en tiempo real<br/>+ pago de cuotas IMSS"]
    COP --> RT
  end

  subgraph BIO["BIOMETRICOS · OFICINAS a OBRA"]
    direction TB
    OFI["Oficinas CR<br/>Entrada inequivoca · filtro entrada/salida"]
    OBRA["Primera obra<br/>Raspberry Pi 5 + acelerador IA + ZKTeco"]
    OFI -->|compliance maduro| OBRA
  end

  OCR --> CRUCE
  CSF --> CALC
  TIMB --> COP
  RT -.->|habilita despliegue en campo| BIO

  classDef pain fill:#2A0E0E,stroke:#FF3B30,stroke-width:2px,color:#F7F4EF;
  classDef ok fill:#08240F,stroke:#00FF66,stroke-width:2px,color:#F7F4EF;
  class CP,CSF,COP pain;
  class RT,OBRA ok;
`;

const LEGEND = [
  { color: C.red, label: 'Dolor a resolver (C.P. · COP)' },
  { color: C.green, label: 'Tiempo real / despliegue en obra' },
  { color: C.muted, label: 'Flujo del sistema' },
];

export default function SB_Arquitectura() {
  return (
    <SectionWrapper id="arquitectura">
      <div style={st.label}>// Arquitectura del sistema</div>
      <h2 style={st.sectionTitle}>Flujo end-to-end<br /><span style={{ color: C.orange }}>ingesta → nómina → obra</span></h2>

      <p style={{ ...st.body, marginBottom: '1.5rem' }}>
        Del documento del trabajador al despliegue de biométricos en obra. Los dos nodos en rojo son
        los dolores centrales; el timbrado y el cálculo de nómina ya están resueltos con Pakey. Los
        biométricos siguen la progresión física del proyecto: primero oficinas CR, después la primera
        obra con Raspberry Pi 5 + acelerador de IA.
      </p>

      <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
        {LEGEND.map((l, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ width: '14px', height: '14px', background: l.color, display: 'inline-block' }} />
            <span style={{ fontFamily: F.mono, fontSize: '0.62rem', letterSpacing: '0.12em', color: C.muted, textTransform: 'uppercase' }}>
              {l.label}
            </span>
          </div>
        ))}
      </div>

      <MermaidDiagram id="arqui" chart={CHART} />

      <p style={{ fontFamily: F.mono, fontSize: '0.62rem', color: C.muted, lineHeight: 1.6, marginTop: '1rem' }}>
        Fases 0 · 1 · 2 (primeros ~6 meses): compliance, nómina, ingesta, determinación de C.P. y
        biométricos en oficinas — en paralelo. El acceso al IMSS, el scraping y la automatización
        de procesos se llevan mínimamente los primeros seis meses.
      </p>
    </SectionWrapper>
  );
}
