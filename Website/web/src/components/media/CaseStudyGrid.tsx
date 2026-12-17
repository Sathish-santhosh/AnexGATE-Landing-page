'use client';

import { useCallback, useState } from 'react';
import type { CaseStudy } from '@anexgate/contracts';
import DownloadModal from './DownloadModal';

/** The case-study cards; "Download Case Study" opens the details popup. */
export default function CaseStudyGrid({ caseStudies }: { caseStudies: readonly CaseStudy[] }) {
  const [file, setFile] = useState<string | null>(null);
  const close = useCallback(() => setFile(null), []);
  return (
    <>
      <div className="row" style={{ alignItems: 'center' }}>
        {caseStudies.map((c) => (
          <div data-scroll="" className="col-lg-3 m-4 card" key={c.file}>
            <img src={c.image} alt={c.title} loading="lazy" />
            <div className="card-title">
              <h4 className="card-name">{c.title}</h4>
            </div>
            <div className="container">
              <p style={{ overflow: 'auto' }} className="scroll">
                {c.summary}
              </p>
            </div>
            <button type="button" className="down-btn" value={c.file} onClick={() => setFile(c.file)}>
              Download Case Study
            </button>
          </div>
        ))}
      </div>
      <DownloadModal kind="case-study" file={file} onClose={close} />
    </>
  );
}
