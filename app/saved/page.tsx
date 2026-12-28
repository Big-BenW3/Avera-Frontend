import { RequireAuth } from "@/lib/auth";
import IdeasBoard from "@/components/IdeasBoard";
export default function Page() {
  return (
    <RequireAuth>
      <IdeasBoard savedOnly />
    </RequireAuth>
  );
}
