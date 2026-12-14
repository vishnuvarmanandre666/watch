import Film from './components/Film';
import Details from './components/Details';

export default function Home() {
  return (
    <>
      <main>
        <Film />
        <Details />
      </main>
      <footer>
        <div className="brand">Calibre Noir</div>
        <p>
          An unofficial design concept. Not affiliated with or endorsed by any watch manufacturer;
          trademarks visible in the imagery belong to their owners. Component descriptions are
          illustrative, not specifications.
        </p>
      </footer>
    </>
  );
}
