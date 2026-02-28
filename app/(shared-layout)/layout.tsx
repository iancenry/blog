import { Navbar } from '../components/web/navbar';

interface Props {
  children: Readonly<React.ReactNode>;
}

export default function SharedLayout({ children }: Props) {
  return (
    <>
      <Navbar />
      {children}
    </>
  );
}
