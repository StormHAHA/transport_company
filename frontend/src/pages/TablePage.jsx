import { useParams } from 'react-router-dom'
import TableView from '../components/table/TableView.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { findMenuItem } from '../utils/menu.js'

export default function TablePage() {
  const { table } = useParams()
  const { menu } = useAuth()
  const title = findMenuItem(menu, table)?.title ?? table
  return <TableView key={table} table={table} title={title} />
}
