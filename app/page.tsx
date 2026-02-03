import { WizardProvider } from '@/components/wizard/wizard-provider';
import { WizardShell } from '@/components/wizard/wizard-shell';

export default function Home() {
  return (
    <WizardProvider>
      <WizardShell />
    </WizardProvider>
  );
}
