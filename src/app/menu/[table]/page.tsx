import MenuClient from "./MenuClient";

export default async function MenuPage({
  params,
}: {
  params: Promise<{ table: string }>;
}) {
  const { table } = await params;
  return <MenuClient tableNumber={table} />;
}
