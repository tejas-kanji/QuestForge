type QuestsSidebarQuestTileProps = {
  title: string;
  total_points: number;
  earned_points: number;
  isActive: boolean;
  onClick: () => void;
};

export default function QuestsSidebarQuestTile({
  title,
  total_points,
  earned_points,
  isActive,
  onClick,
}: QuestsSidebarQuestTileProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-col justify-center items-start gap-1 h-16 w-full rounded-md border p-2 text-left text-sm font-medium transition-colors duration-200 ${
        isActive
          ? "border-on-accent bg-surface text-foreground"
          : "border-on-accent/30 bg-surface/70 text-foreground hover:border-on-accent hover:bg-surface"
      }`}
    >
      <span className="line-clamp-2">{title}</span>
      <span className="shrink-0 text-xs text-muted">{earned_points} / {total_points} pts</span>
    </button>
  );
}
