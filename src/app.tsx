import Layout from "./components/layout/layout"
import { MapView } from "./components/map/view"
import { useTheme } from "./contexts/theme"

function App() {

    const { resolvedTheme } = useTheme()

    return (
        <div>
            <Layout>
                <MapView dark={resolvedTheme === "dark"} />
            </Layout>
        </div>
    )
}

export default App
