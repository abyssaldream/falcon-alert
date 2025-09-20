import { useState } from 'react'
import { Button } from '@/components/ui/button'
import CreateAlertModal from '../CreateAlertModal'

export default function CreateAlertModalExample() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="p-4">
      <Button onClick={() => setIsOpen(true)}>
        Open Create Alert Modal
      </Button>
      
      <CreateAlertModal 
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        onSubmit={(alert) => {
          console.log('Alert submitted:', alert)
          setIsOpen(false)
        }}
      />
    </div>
  )
}