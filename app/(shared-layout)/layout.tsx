import { Navbar } from '../components/web/navbar';

interface Props {
  children: Readonly<React.ReactNode>;
}

export default function SharedLayout({ children }: Props) {
  return (
    <>
      <Navbar />
      <div className='w-full max-w-7xl mx-auto px-4 py-8'>{children}</div>
    </>
  );
}
