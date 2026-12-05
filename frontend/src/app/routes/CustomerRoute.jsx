import { Navigate, Outlet } from 'react-router-dom'
import {useAuth} from "~/app/providers/AuthProvider.jsx";


export default function CustomerRoute() {
    const { user, loading } = useAuth()

    if (loading) {
        return null
    }

    if (user?.vaiTro === 'ADMIN') {
        return <Navigate to="/admin" replace />
    }

    return <Outlet />
}