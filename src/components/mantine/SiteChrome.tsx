import { useDisclosure } from '@mantine/hooks';
import { ChatButton } from './ChatButton';
import { ConsentBar } from './ConsentBar';
import { MantineRoot } from './MantineRoot';
import { SearchDialog } from './SearchDialog';
import { SiteHeader } from './SiteHeader';

type NavItem = { href: string; label: string };

type SiteChromeProps = {
  logoSrc: string;
  mavensLogoSrc: string;
  mavensAi: string;
  linkedin: string;
  chatCtaPath: string;
  serviceNav: readonly NavItem[];
};

export function SiteChrome(props: SiteChromeProps) {
  const [searchOpened, { open, close }] = useDisclosure(false);

  return (
    <MantineRoot>
      <SiteHeader
        logoSrc={props.logoSrc}
        mavensLogoSrc={props.mavensLogoSrc}
        mavensAi={props.mavensAi}
        linkedin={props.linkedin}
        serviceNav={props.serviceNav}
        onSearch={open}
      />
      <SearchDialog opened={searchOpened} onClose={close} />
      <ChatButton href={props.chatCtaPath} />
      <ConsentBar />
    </MantineRoot>
  );
}
