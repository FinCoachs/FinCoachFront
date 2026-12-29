import type { ColorName } from '../constants/theme';
import { TX_TYPE } from '../constants/transactions';
import { useAccounts } from '../context/AccountContext';
import { canReadSms } from '../services/smsReader';
import { ActionRow } from '../ui/ActionRow';
import { Rows } from '../ui/Card';
import { EmptyState } from '../ui/EmptyState';
import type { Glyph } from '../ui/Icon';
import type { RootStackParamList } from './types';

type Entry = {
  icon: Glyph;
  color: ColorName;
  label: string;
  detail: string;
  open: (navigate: Navigate) => void;
};
type Navigate = <T extends keyof RootStackParamList>(name: T, params?: RootStackParamList[T]) => void;

const ENTRIES: Entry[] = [
  {
    icon: 'arrow-up',
    color: 'text',
    label: 'Dépense',
    detail: 'Un achat, une facture, un envoi d’argent',
    open: (navigate) => navigate('OperationForm', { type: TX_TYPE.EXPENSE }),
  },
  {
    icon: 'arrow-down',
    color: 'income',
    label: 'Revenu',
    detail: 'Un salaire, une vente, une aide reçue',
    open: (navigate) => navigate('OperationForm', { type: TX_TYPE.INCOME }),
  },
  {
    icon: 'swap-horizontal',
    color: 'transfer',
    label: 'Transfert entre mes comptes',
    detail: 'Un retrait ou un dépôt en espèces',
    open: (navigate) => navigate('Transfer'),
  },
];

const SMS_ENTRY: Entry = {
  icon: 'chatbox-ellipses',
  color: 'textSecondary',
  label: 'Importer des SMS',
  detail: 'Les opérations lues dans vos messages',
  open: (navigate) => navigate('SmsImport'),
};

type Props = {
  /** Ferme le panneau, puis ouvre l'écran choisi. */
  onNavigate: Navigate;
  onAddAccount: () => void;
};

/** Sans aucun compte, une opération n'a nulle part où aller : on propose d'abord d'en créer un. */
export const AddMenu = ({ onNavigate, onAddAccount }: Props) => {
  const { accounts, ready } = useAccounts();

  if (ready && accounts.length === 0) {
    return (
      <EmptyState
        icon="wallet"
        text="Aucun compte. Ajoutez-en un pour commencer à suivre vos opérations."
        action="Ajouter un compte"
        onAction={onAddAccount}
        primary
      />
    );
  }

  const entries = canReadSms ? [...ENTRIES, SMS_ENTRY] : ENTRIES;
  return (
    <Rows>
      {entries.map(({ open, ...entry }) => (
        <ActionRow key={entry.label} {...entry} onPress={() => open(onNavigate)} />
      ))}
    </Rows>
  );
};
