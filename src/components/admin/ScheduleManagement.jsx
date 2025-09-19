import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Plus, Edit, Trash2 } from 'lucide-react'

export default function PlanningManagement() {
  const [plannings, setPlannings] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingPlanning, setEditingPlanning] = useState(null)
  const [formData, setFormData] = useState({
    type: 'hebdomadaire',
    periodeDebut: '',
    periodeFin: '',
    heureDebut: '09:00',
    heureFin: '17:00',
    description: ''
  })

  // ---------- Fetch plannings depuis la BD ----------
  const fetchPlannings = async () => {
    try {
      const res = await fetch("http://localhost/php-backend1/planning/read.php")
      const data = await res.json()
      if (data.success && Array.isArray(data.planning)) {
        setPlannings(data.planning.map(raw => ({
          id: String(raw.id ?? raw.planning_id ?? Date.now()),
          type: raw.type ?? 'hebdomadaire',
          periodeDebut: raw.periodeDebut ?? '',
          periodeFin: raw.periodeFin ?? '',
          heureDebut: raw.heureDebut ?? '09:00',
          heureFin: raw.heureFin ?? '17:00',
          description: raw.description ?? '',
          statut: raw.statut ?? 'en cours'
        })))
      }
    } catch (err) {
      console.error("Erreur chargement plannings :", err)
    }
  }

  useEffect(() => {
    fetchPlannings()
  }, [])

  // ---------- Filter ----------
  const filteredPlannings = plannings.filter(p => {
    const matchesSearch = (p.description ?? '').toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || (p.statut ?? '') === statusFilter
    return matchesSearch && matchesStatus
  })

  const openCreateDialog = () => {
    setEditingPlanning(null)
    setFormData({
      type: 'hebdomadaire',
      periodeDebut: '',
      periodeFin: '',
      heureDebut: '09:00',
      heureFin: '17:00',
      description: ''
    })
    setIsAddDialogOpen(true)
  }

  const handleOpenEdit = (planning) => {
    setEditingPlanning(planning)
    setFormData({
      type: planning.type,
      periodeDebut: planning.periodeDebut,
      periodeFin: planning.periodeFin,
      heureDebut: planning.heureDebut,
      heureFin: planning.heureFin,
      description: planning.description
    })
    setIsAddDialogOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const url = editingPlanning
      ? "http://localhost/php-backend1/planning/update.php"
      : "http://localhost/php-backend1/planning/create.php"

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingPlanning ? { id: editingPlanning.id, ...formData } : formData)
      })

      const data = await res.json()
      if (data.success) {
        setIsAddDialogOpen(false)
        setEditingPlanning(null)
        fetchPlannings() // recharge toute la table
      } else {
        alert("Erreur : " + data.message)
      }
    } catch (err) {
      console.error(err)
      alert("Erreur réseau lors de l'envoi")
    }
  }

  const deletePlanning = async (id) => {
    if (!confirm("Voulez-vous vraiment supprimer ce planning ?")) return
    try {
      const res = await fetch("http://localhost/php-backend1/planning/delete.php", {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      })
      const data = await res.json()
      if (data.success) fetchPlannings()
    } catch (err) {
      console.error(err)
      alert("Erreur réseau lors de la suppression")
    }
  }

  const getTypeColor = (type) => {
    switch (type) {
      case 'hebdomadaire': return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'mensuel': return 'bg-green-100 text-green-800 border-green-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Gestion du planning</h1>
        <Button onClick={openCreateDialog}>
          <Plus className="h-4 w-4 mr-2" />
          Créer un planning
        </Button>
      </div>

      {/* Table des plannings */}
      <Card>
        <CardHeader>
          <CardTitle>Liste des plannings</CardTitle>
          <CardDescription>Gérez vos plannings personnels</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex space-x-2">
            <Input
              placeholder="Rechercher..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Filtrer" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous</SelectItem>
                <SelectItem value="en cours">En cours</SelectItem>
                <SelectItem value="terminée">Terminée</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                {/* <TableHead>Période</TableHead> */}
                <TableHead>Heures</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPlannings.map(p => (
                <TableRow key={p.id}>
                  <TableCell>{p.type}</TableCell>
                  {/* <TableCell>{p.periodeDebut} - {p.periodeFin}</TableCell> */}
                  <TableCell>{p.heureDebut} - {p.heureFin}</TableCell>
                  <TableCell>{p.description}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end space-x-2">
                      <Button variant="outline" size="sm" onClick={() => handleOpenEdit(p)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => deletePlanning(p.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Calendrier horizontal dynamique */}
      {/* <Card>
        <CardHeader>
          <CardTitle>Calendrier horizontal</CardTitle>
          <CardDescription>Affichage simple de tous les plannings</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex space-x-3 overflow-x-auto">
            {plannings.length === 0 && <span className="text-gray-400">Aucun planning</span>}
            {plannings.map(p => (
              <div key={p.id} className="flex-shrink-0 w-48 p-3 border rounded-lg bg-white">
                <div className="text-sm font-medium text-gray-700 mb-1">{p.periodeDebut} - {p.periodeFin}</div>
                <div className={`text-xs px-2 py-1 rounded border ${getTypeColor(p.type)} mb-1`}>
                  {p.heureDebut} - {p.heureFin}
                </div>
                <div className="text-sm text-gray-600 truncate" title={p.description}>{p.description}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card> */}

      {/* Dialog création / modification */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{editingPlanning ? 'Modifier le planning' : 'Créer un planning'}</DialogTitle>
            <DialogDescription>Remplissez le formulaire ci-dessous</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Type</Label>
              <Select value={formData.type} onValueChange={v => setFormData({ ...formData, type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="hebdomadaire">Hebdomadaire</SelectItem>
                  <SelectItem value="mensuel">Mensuel</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Date début</Label>
                <Input type="date" value={formData.periodeDebut} onChange={e => setFormData({ ...formData, periodeDebut: e.target.value })} required />
              </div>
              <div>
                <Label>Date fin</Label>
                <Input type="date" value={formData.periodeFin} onChange={e => setFormData({ ...formData, periodeFin: e.target.value })} required />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Heure début</Label>
                <Input type="time" value={formData.heureDebut} onChange={e => setFormData({ ...formData, heureDebut: e.target.value })} required />
              </div>
              <div>
                <Label>Heure fin</Label>
                <Input type="time" value={formData.heureFin} onChange={e => setFormData({ ...formData, heureFin: e.target.value })} required />
              </div>
            </div>

            <div>
              <Label>Description</Label>
              <Textarea value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} />
            </div>

            <Button type="submit" className="w-full">{editingPlanning ? 'Mettre à jour' : 'Créer'}</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
