'use client';

import { Fragment, useCallback, useState } from 'react';
import type { Datasheet } from '@anexgate/contracts';
import DownloadModal from './DownloadModal';

/**
 * The datasheet cards. The "All" page shows one block per product family, each closed by a rule;
 * category pages (/2/ to /4/) group the same way. "Download Sheet" opens the details popup.
 */
export default function DatasheetGrid({
  datasheets,
  grouped,
}: {
  datasheets: readonly Datasheet[];
  grouped: boolean;
}) {
  const [file, setFile] = useState<string | null>(null);
  const close = useCallback(() => setFile(null), []);

  const groups: Datasheet[][] = [];
  for (const d of datasheets) {
    const key = grouped ? d.group : 0;
    (groups[key] ??= []).push(d);
  }

  return (
    <>
      {groups.filter(Boolean).map((group, i) => (
        <Fragment key={i}>
          <div className="row portfolio-container">
            {group.map((d) => (
              <div className="col-lg-6 col-md-5 portfolio-item filter-app" key={d.file}>
                {/* The id repeats on every card, as on the live page: the page stylesheet targets #datasheet_h4. */}
                <h4 className="h4" id="datasheet_h4">
                  {d.title}
                </h4>
                <img src={d.image} className="img-fluid" alt={d.title} loading="lazy" />
                <div className="portfolio-info">
                  <div className="portfolio-links">
                    <br />
                    <button
                      type="button"
                      className="download-btn"
                      value={d.file}
                      onClick={() => setFile(d.file)}
                    >
                      Download Sheet
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <hr />
          <br />
        </Fragment>
      ))}
      <DownloadModal kind="datasheet" file={file} onClose={close} />
    </>
  );
}
