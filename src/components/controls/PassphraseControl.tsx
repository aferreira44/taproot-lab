import { HelpLink } from "@/components/controls/HelpLink";
import { routes } from "@/routes";

type PassphraseControlProps = {
  value: string;
  onChange: (value: string) => void;
};

export function PassphraseControl({ value, onChange }: PassphraseControlProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center gap-1">
        <label
          htmlFor="passphrase-input"
          className="text-muted-foreground text-xs font-medium"
        >
          Passphrase (optional BIP-39 extension)
        </label>
        <HelpLink
          to={`${routes.reference}#seed-passphrase`}
          label="Help: passphrase"
        />
      </div>
      <input
        id="passphrase-input"
        type="password"
        autoComplete="new-password"
        spellCheck={false}
        value={value}
        placeholder="Leave empty for no passphrase"
        className="border-border bg-muted focus:border-primary focus:ring-primary/30 w-full rounded-md border px-3 py-2 text-sm focus:ring-1 focus:outline-none"
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}
