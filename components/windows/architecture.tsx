import type { ProjectArchitecture } from "@/types";

/** Boxes joined top to bottom: each row hands over to the one below it. */
export function Architecture({ architecture }: { architecture: ProjectArchitecture }) {
  return (
    <figure>
      <ol className="max-w-[44rem]">
        {architecture.layers.map((layer, index) => (
          <li key={layer.map((part) => part.name).join()}>
            {index > 0 && (
              <span className="mx-auto block h-6 w-0 border-l-2 border-key" aria-hidden="true">
                <span className="-ml-[7px] block translate-y-[17px] border-x-[6px] border-t-[8px] border-x-transparent border-t-key" />
              </span>
            )}
            <ul className="flex flex-col gap-3 sm:flex-row">
              {layer.map((part) => (
                <li key={part.name} className="flex-1 border border-frame bg-well px-4 py-2.5 text-center">
                  <span className="block font-semibold text-key">{part.name}</span>
                  <span className="block text-sm">{part.note}</span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
      {architecture.caption && <figcaption className="mt-4 max-w-[68ch] text-dim">{architecture.caption}</figcaption>}
    </figure>
  );
}
