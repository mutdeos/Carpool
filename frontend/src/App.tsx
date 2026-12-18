import { useCallback, useState } from 'react'
import { Hero, Ticker } from './components/Hero'
import { Intro } from './components/Intro'
import { AuthModal, MyRidesModal, PostRideModal } from './components/Modals'
import { RideBoard } from './components/RideBoard'
import { Cta, Faq, Features, Footer, HowItWorks, Nav, Safety } from './components/Sections'
import { useUser } from './lib/store'

type ModalKind = 'auth' | 'post' | 'mine' | null

export default function App() {
  const user = useUser()
  const [modal, setModal] = useState<ModalKind>(null)
  const [afterAuth, setAfterAuth] = useState<ModalKind>(null)

  const close = useCallback(() => setModal(null), [])
  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

  const offer = () => {
    if (user) return setModal('post')
    setAfterAuth('post')
    setModal('auth')
  }
  const signIn = () => {
    setAfterAuth(null)
    setModal('auth')
  }

  return (
    <>
      <Intro onSkip={() => scrollTo('top')} />
      <div className="site">
        <Nav user={user} onSignIn={signIn} onOffer={offer} onMyRides={() => setModal('mine')} />
        <main>
          <Hero onFind={() => scrollTo('rides')} onOffer={offer} />
          <Ticker items={['Easy rides', 'Networking', 'Friendships', 'Fast', 'Safe', 'Tugende']} />
          <RideBoard onSignIn={signIn} />
          <HowItWorks />
          <Ticker reverse items={['Musanze', 'Huye', 'Rubavu', 'Nyagatare', 'Rusizi', 'Karongi', 'Rwamagana', 'Muhanga']} />
          <Features />
          <Safety />
          <Faq />
          <Cta onFind={() => scrollTo('rides')} onOffer={offer} />
        </main>
        <Footer />
      </div>

      {modal === 'auth' && (
        <AuthModal
          onClose={close}
          onDone={() => {
            if (afterAuth) setTimeout(() => setModal(afterAuth), 0)
          }}
        />
      )}
      {modal === 'post' && <PostRideModal onClose={close} />}
      {modal === 'mine' && <MyRidesModal onClose={close} onPost={() => setModal('post')} />}
    </>
  )
}
