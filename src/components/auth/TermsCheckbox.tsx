import * as WebBrowser from 'expo-web-browser';
import { Fragment } from 'react';
import { LEGAL_PAGES } from '../../constants/legal';
import { Checkbox } from '../../ui/Checkbox';
import { Txt } from '../../ui/Txt';

type Props = { checked: boolean; onChange: (checked: boolean) => void; error?: string };

const ARTICLES: Record<string, string> = { c: 'les', p: 'la' };
const articleOf = (label: string) => ARTICLES[label[0]] ?? '';

/** Consentement, jamais coché d'avance. Chaque texte s'ouvre depuis la phrase. */
export const TermsCheckbox = ({ checked, onChange, error }: Props) => {
  if (LEGAL_PAGES.length === 0) return null;
  const names = LEGAL_PAGES.map(({ label }) => `${articleOf(label)} ${label}`);
  return (
    <Checkbox checked={checked} onChange={onChange} label={`J’accepte ${names.join(' et ')}`} error={error}>
      <Txt type="small">
        J’accepte{' '}
        {LEGAL_PAGES.map(({ label, url }, i) => (
          <Fragment key={url}>
            {i > 0 && ' et '}
            {articleOf(label)}{' '}
            <Txt
              type="small"
              color="primary"
              style={{ textDecorationLine: 'underline' }}
              accessibilityRole="link"
              onPress={() => WebBrowser.openBrowserAsync(url)}
            >
              {label}
            </Txt>
          </Fragment>
        ))}
      </Txt>
    </Checkbox>
  );
};
