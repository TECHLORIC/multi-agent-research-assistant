export default function Header() {
    return (
        <header className="h-16 border-b bg-white flex items-center justify-between px-6">

            <h1 className="text-xl font-bold text-black">
                Multi-Agent Research Assistant
            </h1>

            <div className="flex items-center gap-4">

                <button className="text-gray-600 hover:text-black">
                    Settings
                </button>

                <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">
                    K
                </div>

            </div>

        </header>
    );
}