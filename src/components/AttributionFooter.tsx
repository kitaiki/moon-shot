import { useI18n } from '../i18n/useI18n';

export function AttributionFooter() {
  const { t } = useI18n();

  return (
    <footer className="attribution-footer" aria-label={t('label.assetCredits')}>
      <p className="attribution-label">{t('label.textureCredits')}</p>
      <p className="attribution-copy">
        {t('credits.prefix')}{' '}
        <a
          href="https://svs.gsfc.nasa.gov/4720/"
          target="_blank"
          rel="noreferrer"
        >
          NASA SVS CGI Moon Kit
        </a>
        {t('credits.middle')}{' '}
        <a
          href="https://www.usgs.gov/centers/astrogeology-science-center/science/lunar-orbiter-laser-altimeter-lola-topographic-data"
          target="_blank"
          rel="noreferrer"
        >
          LOLA/USGS
        </a>
        {t('credits.suffix')}
      </p>
    </footer>
  );
}
