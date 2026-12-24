import { useRouter } from 'next/router'
import { Suspense, useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'

import Accordion from '@mui/material/Accordion'
import AccordionDetails from '@mui/material/AccordionDetails'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import useMediaQuery from '@mui/material/useMediaQuery'

import DashboardLayout from '@/components/Dashboard/DashboardLayout'
import Modal from '@/components/Dashboard/Modal'
import PageWindow from '@/components/Dashboard/PageWindow'
import AboutYou from '@/components/Dashboard/RegistrationForms/AboutYou'
import ArchetypeForm from '@/components/Dashboard/RegistrationForms/Archetype'
import DeerhacksForm from '@/components/Dashboard/RegistrationForms/Deerhacks'
import ExperienceForm from '@/components/Dashboard/RegistrationForms/Experience'
import { appToFormMap, formToAppMap } from '@/components/Dashboard/RegistrationForms/helpers'
import OpenEndedResponsesForm from '@/components/Dashboard/RegistrationForms/OpenEndedResponses'
import RegistrationDrawer from '@/components/Dashboard/RegistrationForms/RegistrationDrawer'
import RegistrationStepper from '@/components/Dashboard/RegistrationForms/RegistrationStepper'
import FormReview from '@/components/Dashboard/RegistrationForms/Review'
import { useScreen } from '@/components/Monitor/ScreenContext'
import DesktopScreen from '@/components/Retro/DesktopScreen'
import MessageBox from '@/components/Retro/MessageBox'
import ApplicationsPaused from '@/components/Shared/ApplicationsPaused'
import { useAuth } from '@/contexts/Auth'
import { useFeatureToggle } from '@/contexts/FeatureToggle'
import { useToast } from '@/contexts/Toast'
import { useApplicationUpdate } from '@/hooks/Application/useApplicationUpdate'
import { useApplicationGet } from '@/hooks/Application/userApplicationGet'
import { useResumeGet } from '@/hooks/Application/useResumeGet'
import Error401Page from '@/pages/401'
import Error404Page from '@/pages/404'
import Error500Page from '@/pages/500'
import theme from '@/styles/theme'
import { Application, ApplicationUpdateReq } from '@/types/Application'
import { formKeys, FormSections } from '@/types/Registration'
import { User } from '@/types/User'
import {
  AboutYouZodForm,
  aboutYouZodForm,
  ArchetypeZodForm,
  archetypeZodForm,
  DeerhacksZodForm,
  deerhacksZodForm,
  ExperienceZodForm,
  experienceZodForm,
  OpenEndedResponsesZodForm,
  openEndedResponsesZodForm,
} from '@/types/Zod'
import { getApiErrorMessage } from '@/utils/apiErrors'
import { zodResolver } from '@hookform/resolvers/zod'

type Props = {
  user: User
  savedApplication: Application
}

const Registration = (props: Props) => {
  const { user, savedApplication } = props

  const router = useRouter()
  const { setToast } = useToast()
  const { scroller } = useScreen()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))

  const [application, setApplication] = useState(savedApplication)
  const [activeStep, setActiveStep] = useState(0)
  const [openDrawer, setOpenDrawer] = useState(false)
  const [openConfirmation, setOpenConfirmation] = useState(false)

  const formSections: FormSections = {
    AboutYou: {
      heading: 'About You',
      subHeadings: ['Personal Information', 'Demographics'],
      form: useForm<AboutYouZodForm>({
        mode: 'onChange',
        resolver: zodResolver(aboutYouZodForm),
        defaultValues: appToFormMap.AboutYou(application),
      }),
    },
    Experience: {
      heading: 'Experience',
      subHeadings: [
        'Education',
        'Hackathon Experience',
        'Professional Links',
        'Topics of Interest',
        'Resume',
      ],
      form: useForm<ExperienceZodForm>({
        mode: 'onChange',
        resolver: zodResolver(experienceZodForm),
        defaultValues: appToFormMap.Experience(application),
      }),
    },
    OpenEndedResponses: {
      heading: 'Open Ended Responses',
      subHeadings: ['Essays'],
      form: useForm<OpenEndedResponsesZodForm>({
        mode: 'onChange',
        resolver: zodResolver(openEndedResponsesZodForm),
        defaultValues: appToFormMap.OpenEndedResponses(application),
      }),
    },
    DeerHacks: {
      heading: 'DeerHacks',
      subHeadings: ['How You Heard About Us', 'Dietary Restrictions', 'Meals', 'Fasting'],
      form: useForm<DeerhacksZodForm>({
        mode: 'onChange',
        resolver: zodResolver(deerhacksZodForm),
        defaultValues: appToFormMap.DeerHacks(application),
      }),
    },
    Archetype: {
      heading: 'Planet Avatar',
      subHeadings: ['Fun Question'],
      form: useForm<ArchetypeZodForm>({
        mode: 'onChange',
        resolver: zodResolver(archetypeZodForm),
        defaultValues: appToFormMap.Archetype(application),
      }),
    },
    Review: { heading: 'Review & Submit', subHeadings: [] },
  }

  const { isLoading, mutate: applicationUpdate } = useApplicationUpdate()
  const onSubmit = (props: { req: ApplicationUpdateReq; hideToast?: boolean }) => {
    const { req, hideToast = false } = props
    applicationUpdate(req, {
      onSuccess: () => {
        if (req.is_draft) {
          if (!hideToast) {
            setToast({
              type: 'success',
              message: 'Application saved as draft.',
            })
          }
          // reset so can reload without warning if saved
          formKeys.forEach((key) => {
            if (key !== 'Review')
              formSections[key].form.reset(appToFormMap[key](req.application), {
                keepErrors: true,
              })
          })
        } else {
          scrollToTop(scroller)
          setToast({
            type: 'success',
            message: 'Your application was submitted successfully!',
          })
        }
      },
      onError: (err) => {
        setToast({
          type: 'error',
          message: getApiErrorMessage(err, 'Something went wrong, please try again later.'),
        })
      },
    })
  }

  const saveForm = () => {
    var updatedApp = application

    const currentStep = formKeys[activeStep]
    if (!currentStep || currentStep === 'Review') return updatedApp

    switch (currentStep) {
      case 'AboutYou':
        updatedApp = formToAppMap[currentStep](
          formSections[currentStep].form.getValues(),
          application,
        )
        break
      case 'Experience':
        updatedApp = formToAppMap[currentStep](
          formSections[currentStep].form.getValues(),
          application,
        )
        break
      case 'OpenEndedResponses':
        updatedApp = formToAppMap[currentStep](
          formSections[currentStep].form.getValues(),
          application,
        )
        break
      case 'DeerHacks':
        updatedApp = formToAppMap[currentStep](
          formSections[currentStep].form.getValues(),
          application,
        )
        break
      case 'Archetype':
        updatedApp = formToAppMap[currentStep](
          formSections[currentStep].form.getValues(),
          application,
        )
        break
    }
    setApplication(updatedApp)
    return updatedApp
  }

  const onSaveLater = () => {
    onSubmit({
      req: {
        is_draft: true,
        application: saveForm(), // state not updated fast enough so have to pass it in
      },
    })
  }

  const handleNextStep = (newApp: Application) => {
    const closedStep = formKeys[activeStep]
    if (closedStep !== 'Review') {
      formSections[closedStep].form.trigger()
    }
    setActiveStep((step) => step + 1)
    scrollToTop(scroller)
    setApplication(newApp)
  }

  const handleAccordionChange = (i: number) => {
    saveForm()
    scrollToTop(scroller)
    setActiveStep(i)
  }

  const unsavedChanges =
    Object.keys(formSections.AboutYou.form.formState.dirtyFields).length ||
    Object.keys(formSections.Experience.form.formState.dirtyFields).length ||
    Object.keys(formSections.OpenEndedResponses.form.formState.dirtyFields).length ||
    Object.keys(formSections.DeerHacks.form.formState.dirtyFields).length ||
    Object.keys(formSections.Archetype.form.formState.dirtyFields).length

  useEffect(() => {
    const handleWindowClose = (e: any) => {
      if (!unsavedChanges) return
      e.preventDefault()
      return (e.returnValue = 'You have unsaved changes. Are you sure you want to leave?')
    }
    const handleBrowseAway = () => {
      if (!unsavedChanges) return
      if (confirm('You have unsaved changes. Are you sure you want to leave?')) return
      router.events.emit('routeChangeError')
      throw 'routeChange aborted.'
    }
    window.addEventListener('beforeunload', handleWindowClose)
    router.events.on('routeChangeStart', handleBrowseAway)
    return () => {
      window.removeEventListener('beforeunload', handleWindowClose)
      router.events.off('routeChangeStart', handleBrowseAway)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unsavedChanges])

  return (
    <Grid container spacing={3} pb={{ xs: '5rem', md: 0 }}>
      {!isMobile && (
        <RegistrationStepper
          activeStep={activeStep}
          formSections={formSections}
          handleAccordionChange={handleAccordionChange}
          saveForLaterButton={{
            isLoading,
            disabled: !unsavedChanges,
            onClick: onSaveLater,
          }}
        />
      )}
      {isMobile && (
        <RegistrationDrawer
          open={openDrawer}
          setOpen={setOpenDrawer}
          activeStep={activeStep}
          formSections={formSections}
        >
          <RegistrationStepper
            activeStep={activeStep}
            formSections={formSections}
            handleAccordionChange={handleAccordionChange}
            saveForLaterButton={{
              isLoading,
              disabled: !unsavedChanges,
              onClick: onSaveLater,
            }}
          />
        </RegistrationDrawer>
      )}
      <Grid item xs={12} md={9}>
        {formKeys.map((section, i) => {
          return (
            <Accordion
              expanded={activeStep === i}
              key={section}
              sx={{
                width: '100%',
                opacity: activeStep === i ? '1' : '0',
                background: 'transparent',
                border: 0,
                boxShadow: 'none',
                '&::before': { display: 'none' },
                ...(activeStep !== i && { height: 0 }),
              }}
            >
              <AccordionDetails sx={{ px: 0 }}>
                {i === activeStep && (
                  <>
                    {section === 'AboutYou' && (
                      <AboutYou
                        user={user}
                        form={formSections[section].form}
                        onNext={(data: AboutYouZodForm) => {
                          handleNextStep(formToAppMap.AboutYou(data, application))
                        }}
                      />
                    )}
                    {section === 'Experience' && (
                      <ExperienceForm
                        form={formSections[section].form}
                        onNext={(data: ExperienceZodForm) => {
                          handleNextStep(formToAppMap.Experience(data, application))
                        }}
                      />
                    )}
                    {section === 'OpenEndedResponses' && (
                      <OpenEndedResponsesForm
                        form={formSections[section].form}
                        onNext={(data: OpenEndedResponsesZodForm) => {
                          handleNextStep(formToAppMap.OpenEndedResponses(data, application))
                        }}
                      />
                    )}
                    {section === 'DeerHacks' && (
                      <DeerhacksForm
                        form={formSections[section].form}
                        onNext={(data: DeerhacksZodForm) => {
                          handleNextStep(formToAppMap.DeerHacks(data, application))
                        }}
                      />
                    )}
                    {section === 'Archetype' && (
                      <ArchetypeForm
                        form={formSections[section].form}
                        onNext={(data: ArchetypeZodForm) => {
                          handleNextStep(formToAppMap.Archetype(data, application))
                        }}
                        savedArchetype={application.archetype}
                      />
                    )}
                    {section === 'Review' && (
                      <FormReview
                        user={user}
                        application={application}
                        onSubmit={() => setOpenConfirmation(true)}
                        isSubmitting={isLoading}
                      />
                    )}
                  </>
                )}
              </AccordionDetails>
            </Accordion>
          )
        })}
        {activeStep > 0 && (
          <Button onClick={() => handleAccordionChange(activeStep - 1)} disabled={isLoading}>
            &lt; Back
          </Button>
        )}
      </Grid>
      <Suspense>
        <Modal
          open={openConfirmation}
          title="Submit Application"
          onClose={() => setOpenConfirmation(false)}
          primaryButton={{
            text: 'Submit',
            onClick: () => onSubmit({ req: { is_draft: false, application } }),
            loading: isLoading,
          }}
          secondaryButton={{
            text: 'Cancel',
            onClick: () => setOpenConfirmation(false),
          }}
        >
          <Typography>
            You will not be able to re-submit your application. Likewise, you will be unable to
            change your name and email after registering. Are you sure you want to proceed?
          </Typography>
        </Modal>
      </Suspense>
    </Grid>
  )
}

const RegistrationLoader = () => {
  const { toggles } = useFeatureToggle()
  const { user, loading, authenticated } = useAuth()

  const allowedStatuses = ['registering', 'applied', 'selected', 'accepted', 'attended', 'rejected']

  const enabled =
    authenticated &&
    user?.status &&
    allowedStatuses.includes(user.status) &&
    (toggles.signupHacker || user.status !== 'registering') &&
    !toggles.applicationsPaused

  const {
    data: applicationData,
    isLoading: applicationLoading,
    isError: applicationError,
  } = useApplicationGet({ enabled })

  const {
    data: resumeData,
    isLoading: resumeLoading,
    isError: resumeError,
  } = useResumeGet({ enabled: enabled && !!applicationData })

  if (!toggles.dashboard) return <Error404Page />
  if (!loading && !authenticated) return <Error401Page />

  if (user?.status && !allowedStatuses.includes(user.status)) {
    return (
      <DesktopScreen title="Registration">
        <MessageBox
          title="Registration"
          kind="error"
          heading="Unauthorized"
          actions={[{ label: 'Go Back', href: '/dashboard' }]}
        >
          <p className="m-0">User unauthorized to register.</p>
        </MessageBox>
      </DesktopScreen>
    )
  }

  if (toggles.applicationsPaused) {
    return <ApplicationsPaused />
  }

  if (!toggles.signupHacker && user?.status && user.status === 'registering') {
    return <ApplicationsPaused />
  }

  if (applicationError || resumeError) return <Error500Page />

  if (loading || !authenticated || !user || applicationLoading || resumeLoading) {
    return <DashboardLayout title="Registration" loading />
  }

  const application = {
    ...applicationData.application,
    resume_file_name: '',
    resume_link: '',
    resume_update_count: 0,
    ...(resumeData && { ...resumeData }),
  }

  return (
    <DashboardLayout title="Registration">
      <PageWindow title="My Application" bodyClassName="p-3 sm:p-5">
        {user.status === 'registering' ? (
          <Registration user={user} savedApplication={application} />
        ) : (
          <FormReview user={user} application={application} />
        )}
      </PageWindow>
    </DashboardLayout>
  )
}

// Inside the monitor the page scrolls in the screen, not the window.
const scrollToTop = (scroller: HTMLElement | null) => {
  ;(scroller ?? window).scrollTo({ top: 0, left: 0, behavior: 'smooth' })
}

export default RegistrationLoader
