import { useState } from "react";
import { downloadJson, exportMyData, listStoredData } from "../privacy";
import type { StoredItem } from "../privacy";

interface PrivacyPageProps {
  onDeleteAll: () => void;
}

function readItems(): StoredItem[] {
  try {
    return listStoredData(localStorage);
  } catch {
    return [];
  }
}

const buttonClass =
  "rounded-[10px] border border-line px-3.5 py-2 text-xs font-bold text-ink transition hover:bg-[#f1f3f8] focus-visible:outline-2 focus-visible:outline-primary";
const dangerButtonClass =
  "rounded-[10px] bg-[#c64444] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#a93434] focus-visible:outline-2 focus-visible:outline-[#c64444]";

function PrivacyPage({ onDeleteAll }: PrivacyPageProps) {
  const [items, setItems] = useState<StoredItem[]>(readItems);
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState("");

  function handleExport(): void {
    try {
      downloadJson("campusflow-data.json", exportMyData(localStorage, new Date()));
      setMessage("Your file has been downloaded.");
    } catch {
      setMessage("Export failed. This browser may block local storage.");
    }
  }

  function handleDelete(): void {
    onDeleteAll();
    setItems(readItems());
    setConfirming(false);
    setMessage("All CampusFlow data in this browser has been deleted.");
  }

  return (
    <section className="mx-auto w-full max-w-[920px] px-5 pt-[46px] pb-20 max-sm:px-3.5">
      <p className="mb-2 text-[11px] font-extrabold tracking-[0.18em] text-brand">YOUR PRIVACY</p>
      <h1 className="m-0 text-[34px] leading-[1.15] tracking-[-0.03em] max-sm:text-[28px]">
        Your data
      </h1>
      <p className="mt-3 max-w-[720px] text-sm leading-relaxed text-muted">
        CampusFlow keeps your projects in this browser only. We do not have an account system, we
        do not collect your email, and we do not send your projects anywhere. You can download
        everything we hold or delete it at any time.
      </p>

      <div className="mt-7 rounded-[18px] border border-line bg-white p-6 shadow-soft">
        <h2 className="m-0 text-base">Privacy notice</h2>
        <ul className="mt-3 mb-0 grid gap-2 pl-5 text-[13px] leading-relaxed text-muted">
          <li>
            <strong className="text-ink">What:</strong> projects you add, and your choice about
            weather.
          </li>
          <li>
            <strong className="text-ink">Where:</strong> the local storage of this browser, on this
            device. Nothing is uploaded to a CampusFlow server.
          </li>
          <li>
            <strong className="text-ink">Why:</strong> so your projects are still here after you
            reload the page.
          </li>
          <li>
            <strong className="text-ink">How long:</strong> until you delete them below.
          </li>
          <li>
            <strong className="text-ink">Who else sees it:</strong> Open-Meteo receives a weather
            request only after you press <em>Show weather</em>. Like any website it sees your IP
            address and browser details. Until then, it receives nothing from this app.
          </li>
          <li>
            <strong className="text-ink">Your choices:</strong> export your data as JSON, turn
            weather off, or delete all CampusFlow data here.
          </li>
        </ul>
      </div>

      <div className="mt-5 rounded-[18px] border border-line bg-white p-6 shadow-soft">
        <h2 className="m-0 text-base">Stored in this browser</h2>
        <p className="mt-1 mb-4 text-xs text-muted">
          Keys beginning with <code>campusflow.</code>, including data left by earlier versions.
        </p>
        {items.length === 0 ? (
          <p className="m-0 text-[13px] text-muted">Nothing is stored.</p>
        ) : (
          <ul className="m-0 grid gap-2 p-0 list-none">
            {items.map((item) => (
              <li
                key={item.key}
                className="flex items-center justify-between gap-4 rounded-lg bg-canvas px-3 py-2 text-[12px]"
              >
                <code className="break-all">{item.key}</code>
                <span className="shrink-0 text-muted">{item.bytes} bytes</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3 rounded-[18px] border border-line bg-white p-6 shadow-soft">
        <button type="button" className={buttonClass} onClick={handleExport}>
          Export my data
        </button>
        {!confirming && (
          <button type="button" className={dangerButtonClass} onClick={() => setConfirming(true)}>
            Delete my data
          </button>
        )}
        {confirming && (
          <>
            <p className="m-0 text-[13px] font-semibold text-[#c64444]">
              This deletes all CampusFlow data in this browser.
            </p>
            <button type="button" className={dangerButtonClass} onClick={handleDelete}>
              Yes, delete everything
            </button>
            <button type="button" className={buttonClass} onClick={() => setConfirming(false)}>
              Cancel
            </button>
          </>
        )}
        {message && (
          <p role="status" className="m-0 w-full text-[12px] text-muted">
            {message}
          </p>
        )}
      </div>
    </section>
  );
}

export default PrivacyPage;
