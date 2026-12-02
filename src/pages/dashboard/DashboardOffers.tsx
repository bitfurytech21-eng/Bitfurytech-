import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Award, LockKeyhole, ArrowRight, RefreshCw } from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { Button, Card } from "../../components/ui";
import { fetchDashboardOverview } from "../../services/dashboardApi";

const ACCESS_THRESHOLD = 5000;

export default function DashboardOffers() {
  const [totalDeposit, setTotalDeposit] = useState<number | null>(null);
  const [error, setError] = useState("");

  const loadEligibility = async () => {
    setError("");
    try {
      const overview = await fetchDashboardOverview();
      setTotalDeposit(Number(overview.metrics.totalDeposit) || 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to verify your deposit total.");
    }
  };

  useEffect(() => { void loadEligibility(); }, []);

  return (
    <DashboardLayout
      title="Exclusive Offers"
      subtitle="BitfuryTech privileges and rewards access"
      actions={<Button variant="outline" size="sm" onClick={() => void loadEligibility()}><RefreshCw className="w-3.5 h-3.5" /> Refresh eligibility</Button>}
    >
      {totalDeposit === null ? (
        <Card padding="lg"><p className="text-sm text-[#5A6B7C]">Verifying your completed deposit records…</p>{error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}</Card>
      ) : totalDeposit < ACCESS_THRESHOLD ? (
        <Card padding="lg" className="max-w-2xl">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 shrink-0 flex items-center justify-center bg-[#F1F4F7] text-[#526577]"><LockKeyhole className="w-6 h-6" /></div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#B92841]">Access not yet available</p>
              <h2 className="mt-2 text-xl font-bold text-[#102030]">Reach the $5,000 deposit milestone</h2>
              <p className="mt-3 text-sm leading-6 text-[#5A6B7C]">The Exclusive Offers dashboard section becomes accessible when your verified, completed deposits total at least $5,000. Pending deposits are not included.</p>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="border border-[#DCE4EC] p-4"><p className="text-xs text-[#718096]">Verified deposits</p><p className="mt-1 text-lg font-bold tabular-nums text-[#102030]">{totalDeposit.toLocaleString("en-US", { style: "currency", currency: "USD" })}</p></div>
                <div className="border border-[#DCE4EC] p-4"><p className="text-xs text-[#718096]">Access threshold</p><p className="mt-1 text-lg font-bold tabular-nums text-[#102030]">$5,000.00</p></div>
              </div>
              <Link to="/deposit" className="inline-flex items-center gap-2 mt-5 text-sm font-semibold text-[#B92841] hover:underline">Go to deposit <ArrowRight className="w-4 h-4" /></Link>
            </div>
          </div>
        </Card>
      ) : (
        <div className="space-y-6">
          <Card padding="lg" className="border-[#DCE4EC]">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 shrink-0 flex items-center justify-center bg-[#FDF1F3] text-[#B92841]"><Award className="w-6 h-6" /></div>
              <div><p className="text-xs font-bold uppercase tracking-wider text-[#1B8060]">Eligibility threshold reached</p><h2 className="mt-2 text-xl font-bold text-[#102030]">Your Exclusive Offers access is unlocked</h2><p className="mt-2 text-sm leading-6 text-[#5A6B7C]">Your verified completed deposits meet the $5,000 access requirement. Review the programme categories, qualification criteria and application information.</p><p className="mt-3 text-sm font-semibold text-[#102030]">Verified total deposits: {totalDeposit.toLocaleString("en-US", { style: "currency", currency: "USD" })}</p></div>
            </div>
          </Card>
          <Card padding="lg">
            <h3 className="text-lg font-bold text-[#102030]">BitfuryTech Privileges &amp; Rewards</h3>
            <p className="mt-2 text-sm leading-6 text-[#5A6B7C]">Explore the Beginners milestone offer, seasonal holiday batches and Master Pro recognition categories. Each offer has its own additional eligibility criteria; reaching the dashboard access threshold does not automatically qualify an account for every reward.</p>
            <Link to="/offers" className="inline-flex items-center gap-2 mt-5 bg-[#1B4962] px-5 py-3 text-sm font-bold text-white hover:bg-[#14374B]">View full offer details <ArrowRight className="w-4 h-4" /></Link>
          </Card>
        </div>
      )}
    </DashboardLayout>
  );
}
