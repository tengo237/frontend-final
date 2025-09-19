import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Checkbox } from '@/components/ui/checkbox'
import { Plus, Trash2, Search, CheckSquare, Clock, AlertCircle, MessageSquare } from 'lucide-react'

export default function TaskManagement() {
  const [tasks, setTasks] = useState([])
  const [employees, setEmployees] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [formData, setFormData] = useState({ titre: '', description: '', assigneA: [], dateEcheance: '' })

  // Lire les tâches
  useEffect(() => {
    fetch('http://localhost/php-backend1/tasks/read.php')
      .then(res => res.json())
      .then(data => {
        if (data.success && Array.isArray(data.tasks)) {
          console.log(data.tasks)
          setTasks(data.tasks.map(t => ({
            ...t,
            assigneA: t.assigner,
            statut: t.statut ?? 'en cours',
            dateCreation: t.date_creation ?? t.dateCreation ?? '',
            dateEcheance: t.date_echeance ?? t.dateEcheance ?? ''
          })))
        }
      })
      .catch(err => console.error('Erreur chargement tâches :', err))
  }, [])

  // Lire les employés
  useEffect(() => {
    fetch('http://localhost/php-backend1/users/read.php')
      .then(res => res.json())
      .then(data => {
        if (data.success && Array.isArray(data.users)) {
          // Stocker les noms complets
          setEmployees(data.users.map(u => ({ fullName: `${u.prenom} ${u.nom}` })))
        }
      })
      .catch(err => console.error('Erreur chargement employés :', err))
  }, [])

  const handleAssigneeChange = (name, checked) => {
    if (checked) {
      if (!formData.assigneA.includes(name)) setFormData({ ...formData, assigneA: [...formData.assigneA, name] })
    } else {
      setFormData({ ...formData, assigneA: formData.assigneA.filter(n => n !== name) })
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.titre || !formData.dateEcheance || formData.assigneA.length === 0) {
      alert("Veuillez remplir le titre, la date d'échéance et sélectionner au moins un assigné.")
      return
    }

    const payload = {
      titre: formData.titre,
      description: formData.description,
      date_echeance: formData.dateEcheance,
      assigner: JSON.stringify(formData.assigneA) // noms complets
    }

    try {
      if (editingTask) {
        const res = await fetch('http://localhost/php-backend1/tasks/update.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: editingTask.id, ...payload })
        })
        const data = await res.json()
        if (data.success) {
          setTasks(tasks.map(t => t.id === editingTask.id ? { ...t, ...payload, assigneA: formData.assigneA } : t))
          setEditingTask(null)
          setIsAddDialogOpen(false)
        } else alert("Erreur mise à jour : " + data.message)
      } else {
        const res = await fetch('http://localhost/php-backend1/tasks/create.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        })
        const data = await res.json()
        if (data.success) {
          const newTask = { id: String(data.tache_id ?? Date.now()), ...payload, assigneA: formData.assigneA, statut: 'en cours', dateCreation: new Date().toISOString().split('T')[0], commentaires: [] }
          setTasks([...tasks, newTask])
          setIsAddDialogOpen(false)
        } else alert("Erreur création : " + data.message)
      }
      setFormData({ titre: '', description: '', assigneA: [], dateEcheance: '' })
    } catch (err) {
      console.error("Erreur Submit tâche :", err)
      alert("Erreur réseau lors de l'envoi.")
    }
  }

  const updateTaskStatus = async (taskId, newStatus) => {
    try {
      const res = await fetch('http://localhost/php-backend1/tasks/update.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: taskId, statut: newStatus })
      })
      const data = await res.json()
      if (data.success) setTasks(tasks.map(t => t.id === taskId ? { ...t, statut: newStatus } : t))
      else alert("Erreur mise à jour statut : " + data.message)
    } catch (err) {
      console.error("Erreur update statut :", err)
      alert("Erreur réseau lors de la mise à jour du statut.")
    }
  }

  const deleteTask = async (taskId) => {
    if (!confirm("Voulez-vous vraiment supprimer cette tâche ?")) return
    try {
      const res = await fetch('http://localhost/php-backend1/tasks/delete.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: taskId })
      })
      const data = await res.json()
      if (data.success) setTasks(tasks.filter(t => t.id !== taskId))
      else alert("Erreur suppression : " + data.message)
    } catch (err) {
      console.error("Erreur suppression tâche :", err)
      alert("Erreur réseau lors de la suppression.")
    }
  }

  const filteredTasks = tasks.filter(task => {
    const titre = (task.titre ?? '').toLowerCase()
    const description = (task.description ?? '').toLowerCase()
    const matchesSearch = titre.includes(searchTerm.toLowerCase()) || description.includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || (task.statut ?? '').toString() === statusFilter
    return matchesSearch && matchesStatus
  })

  const getStatusColor = (status) => {
    switch (status) {
      case 'terminée': return 'bg-green-100 text-green-800'
      case 'en cours': return 'bg-blue-100 text-blue-800'
      case 'non achevée': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'terminée': return <CheckSquare className="h-4 w-4" />
      case 'en cours': return <Clock className="h-4 w-4" />
      case 'non achevée': return <AlertCircle className="h-4 w-4" />
      default: return <Clock className="h-4 w-4" />
    }
  }

  return (
    <div className="space-y-6">
      {/* Header & création tâche */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestion des tâches</h1>
          <p className="text-gray-600 mt-2">Créez, assignez et suivez les tâches de votre équipe</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              {editingTask ? "Modifier" : "Créer une tâche"}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>{editingTask ? "Modifier la tâche" : "Créer une nouvelle tâche"}</DialogTitle>
              <DialogDescription>
                Remplissez les informations pour {editingTask ? "modifier" : "créer"} la tâche.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="titre">Titre</Label>
                <Input id="titre" value={formData.titre} onChange={e => setFormData({...formData, titre: e.target.value})} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} rows={3} />
              </div>
              <div className="space-y-2">
                <Label>Assigné à</Label>
                <div className="space-y-2">
                  {employees.map(emp => (
                    <div key={emp.fullName} className="flex items-center space-x-2">
                      <Checkbox
                        checked={formData.assigneA.includes(emp.fullName)}
                        onCheckedChange={checked => handleAssigneeChange(emp.fullName, checked)}
                      />
                      <Label>{emp.fullName}</Label>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="dateEcheance">Date d'échéance</Label>
                <Input id="dateEcheance" type="date" value={formData.dateEcheance} onChange={e => setFormData({...formData, dateEcheance: e.target.value})} required />
              </div>
              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>Annuler</Button>
                <Button type="submit">{editingTask ? "Modifier" : "Créer"}</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Table tâches */}
      <Card>
        <CardHeader className="flex justify-between items-center">
          <div>
            <CardTitle>Liste des tâches</CardTitle>
            <CardDescription>Gérez et suivez l'avancement des tâches</CardDescription>
          </div>
          <div className="flex space-x-4">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous</SelectItem>
                <SelectItem value="en cours">En cours</SelectItem>
                <SelectItem value="terminée">Terminée</SelectItem>
                <SelectItem value="non achevée">En retard</SelectItem>
              </SelectContent>
            </Select>
            <div className="relative w-64">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Rechercher..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-8" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Titre</TableHead>
                <TableHead>Assigné à</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Date création</TableHead>
                <TableHead>Échéance</TableHead>
                <TableHead>Commentaires</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTasks.map(task => (
                <TableRow key={task.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{task.titre}</div>
                      <div className="text-sm text-gray-500 truncate max-w-xs">{task.description}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {task.assigneA[0] ?  <Badge key={task.assigneA} variant="secondary" className="text-xs">{task.assigneA}</Badge> : <Badge variant="secondary">Inconnu</Badge>}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(task.statut)}>
                      <div className="flex items-center space-x-1">{getStatusIcon(task.statut)}<span>{task.statut}</span></div>
                    </Badge>
                  </TableCell>
                  <TableCell>{new Date(task.dateCreation).toLocaleDateString('fr-FR')}</TableCell>
                  <TableCell><span className={new Date(task.dateEcheance) < new Date() && task.statut !== 'terminée' ? 'text-red-600 font-medium' : ''}>{new Date(task.dateEcheance).toLocaleDateString('fr-FR')}</span></TableCell>
                  <TableCell><div className="flex items-center space-x-1"><MessageSquare className="h-4 w-4 text-gray-400" /><span className="text-sm">{task.commentaires?.length || 0}</span></div></TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end space-x-2">
                      <Select value={task.statut} onValueChange={value => updateTaskStatus(task.id, value)}>
                        <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="en cours">En cours</SelectItem>
                          <SelectItem value="terminée">Terminée</SelectItem>
                          <SelectItem value="non achevée">En retard</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button variant="outline" size="sm" onClick={() => setEditingTask(task) && setIsAddDialogOpen(true)}><MessageSquare className="h-4 w-4" /></Button>
                      <Button variant="outline" size="sm" onClick={() => deleteTask(task.id)}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
