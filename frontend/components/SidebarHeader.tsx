type Props = {
    onNewChat: () => void;
};

export default function SidebarHeader({ onNewChat }: Props) {
    return (
        <div className="p-4 border-b border-zinc-800">

            <button
                onClick={onNewChat}
                className="
                    w-full
                    rounded-xl
                    bg-zinc-800
                    hover:bg-zinc-700
                    py-3
                    font-medium
                    transition
                "
            >
                + New Research
            </button>

        </div>
    );
}