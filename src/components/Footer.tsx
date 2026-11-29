import React from 'react';
import { MarketingFooter } from './marketing/Layout';

/** Site footer for the logged-in app pages: the same footer as the public pages. */
const Footer: React.FC = () => (
  <div className="mk mk--bare">
    <MarketingFooter />
  </div>
);

export default Footer;
