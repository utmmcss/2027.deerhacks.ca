import { Suspense, useState } from 'react'

import ChecklistIcon from '@mui/icons-material/Checklist'
import Typography from '@mui/material/Typography'

import ModalChecklist from '@/components/Dashboard/ModalChecklist'
import TileWindow from '@/components/Dashboard/TileWindow'

const TileChecklist = () => {
  const [open, setOpen] = useState(false)

  return (
    <>
      <TileWindow
        title="Checklist"
        icon={<ChecklistIcon color="success" fontSize="inherit" />}
        onClick={() => setOpen(true)}
      >
        <Typography variant="body2">DeerHacks Checklist</Typography>
      </TileWindow>
      <Suspense>
        <ModalChecklist open={open} setOpen={setOpen} />
      </Suspense>
    </>
  )
}

export default TileChecklist
