import BunkMap from "../components/BunkMap";

function Dashboard() {
  return (
    <div className="p-4">
      <h1 className="text-xl font-bold mb-4">Nearby EV Bunks</h1>
      <BunkMap />
    </div>
  );
}

export default Dashboard;
