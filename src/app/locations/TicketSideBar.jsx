import { useCallback, useEffect, useMemo, useState } from 'react'
import { useClient } from '../hooks/useClient'
import { Button } from '@zendeskgarden/react-buttons'
import { Grid, Row, Col } from '@zendeskgarden/react-grid'
import { LG, MD, SM } from '@zendeskgarden/react-typography'
import styled, { keyframes } from 'styled-components'

const JSONPLACEHOLDER_USERS = 'https://jsonplaceholder.typicode.com/users?email='
const JSONPLACEHOLDER_POSTS = 'https://jsonplaceholder.typicode.com/posts?userId='

function trimText(text, max = 140) {
  if (!text) return ''
  const str = String(text)
  return str.length > max ? `${str.slice(0, max - 1)}…` : str
}

function buildDraft({ name, subject, company, city }, tone) {
  const base = `Hi ${name || 'there'}, thanks for reaching out about "${subject || ''}". I’ve reviewed your message and account with ${company || 'your company'} in ${city || 'your city'}.`
  if (tone === 'Concise') {
    return `${base} Next steps: … Please confirm any extra details so I can proceed.`
  }
  // Friendly default
  return `${base} Here’s what I can do next: … If you could share any extra details, I’ll jump on it right away. Thanks!`
}

const TicketSideBar = () => {
  const client = useClient()

  const [ticket, setTicket] = useState({ email: '', subject: '', description: '' })
  const [customer, setCustomer] = useState(null)
  const [posts, setPosts] = useState([])
  const [tone, setTone] = useState('Friendly')
  const [draft, setDraft] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notFound, setNotFound] = useState(false)

  const resize = useCallback(() => {
    client.invoke('resize', { width: '100%', height: '520px' })
  }, [client])
  
const formatEmailCase = (email) => {
  if (!email) return '';
  const [name, domain] = email.split('@');

  // Split but keep separators in the array (capture group)
  const parts = name.split(/([._])/);

  const capitalizedName = parts
    .map(part => {
      // Only capitalize alphanumeric segments, leave . or _ alone
      return /^[a-z0-9]/i.test(part)
        ? part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()
        : part;
    })
    .join('');

  return `${capitalizedName}@${domain.toLowerCase()}`;
};




  const regenerateDraft = useCallback(
    (overrideTone) => {
      const useTone = overrideTone || tone
      const context = {
        name: customer?.name,
        subject: ticket.subject,
        company: customer?.company?.name,
        city: customer?.address?.city
      }
      setDraft(buildDraft(context, useTone))
    },
    [customer, ticket.subject, tone]
  )

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError('')
    setNotFound(false)

    try {
      const ticketFields = ['ticket.requester.email', 'ticket.subject', 'ticket.description']
      const data = await client.get(ticketFields)
      const email = data['ticket.requester.email'] || ''
      const subject = data['ticket.subject'] || ''
      const description = data['ticket.description'] || ''
      setTicket({ email, subject, description })
      console.log("formatEmailCase(email)>>",formatEmailCase(email));
      console.log("data>>",data);
      

      let foundUser = null
      if (email) {
        const userRes = await fetch(`${JSONPLACEHOLDER_USERS}${encodeURIComponent(formatEmailCase(email))}`)
        
        if (!userRes.ok) throw new Error('Failed to fetch user')
        const users = await userRes.json()
       console.log("userRes>>>",users);
        foundUser = users?.[0] || null
      }

      if (!foundUser) {
        setCustomer(null)
        setPosts([])
        setNotFound(true)
        setDraft(buildDraft({ name: '', subject, company: '', city: '' }, tone))
        return
      }

      console.log("foundUser>>>",foundUser);
      
      setCustomer(foundUser)

      const postsRes = await fetch(`${JSONPLACEHOLDER_POSTS}${encodeURIComponent(foundUser.id)}`)
      if (!postsRes.ok) throw new Error('Failed to fetch posts')
          console.log("postsRes>>>",postsRes);
      const allPosts = await postsRes.json()
      const lastThree = allPosts.slice(-3).reverse()
      setPosts(lastThree)
      console.log("allPosts>>>",allPosts);

      setDraft(
        buildDraft(
          {
            name: foundUser.name,
            subject,
            company: foundUser.company?.name,
            city: foundUser.address?.city
          },
          tone
        )
      )
    } catch (e) {
      setError(e?.message || 'Something went wrong')
    } finally {
      setLoading(false)
      resize()
    }
  }, [client, resize, tone])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  useEffect(() => {
    resize()
  }, [resize, draft])

  const onCopy = async () => {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(draft)
      } else {
        // Fallback: try ZAF clipboard API if available
        await client.invoke('clipboard.set', draft)
      }
    } catch (_) {
      // ignore
    }
  }

  const ticketSummary = useMemo(
    () => ({
      email: ticket.email,
      subject: trimText(ticket.subject, 120),
      description: trimText(ticket.description, 160)
    }),
    [ticket]
  )

  if (loading) {
    return (
      <Container>
        <Section>
          <SectionHeading>
            <LG isBold>Ticket</LG>
          </SectionHeading>
          <KeyValueTable>
            <tbody>
              <tr>
                <th><Skeleton width="80px" /></th>
                <td><Skeleton /></td>
              </tr>
              <tr>
                <th><Skeleton width="80px" /></th>
                <td><Skeleton width="90%" /></td>
              </tr>
              <tr>
                <th><Skeleton width="80px" /></th>
                <td><SkeletonLines lines={2} /></td>
              </tr>
            </tbody>
          </KeyValueTable>
        </Section>

        <Section>
          <SectionHeading>
            <LG isBold>Customer</LG>
          </SectionHeading>
          <KeyValueTable>
            <tbody>
              {Array.from({ length: 4 }).map((_, i) => (
                <tr key={i}>
                  <th><Skeleton width="90px" /></th>
                  <td><Skeleton width={i % 2 ? '60%' : '40%'} /></td>
                </tr>
              ))}
            </tbody>
          </KeyValueTable>
        </Section>

        <Section>
          <SectionHeading>
            <LG isBold>Last 3 Posts</LG>
          </SectionHeading>
          <List>
            {Array.from({ length: 3 }).map((_, i) => (
              <li key={i}><Skeleton width={i === 0 ? '85%' : i === 1 ? '70%' : '60%'} /></li>
            ))}
          </List>
        </Section>

        <Section>
          <SectionHeading>
            <LG isBold>Reply Draft</LG>
          </SectionHeading>
          <Row>
            <Col>
              <ToneLabel>Tone</ToneLabel>
              <Skeleton width="140px" height="32px" radius="6px" />
            </Col>
          </Row>
          <DraftBox>
            <SkeletonLines lines={3} />
          </DraftBox>
          <Actions>
            <Skeleton width="120px" height="32px" radius="6px" />
            <Skeleton width="150px" height="32px" radius="6px" />
            <Skeleton width="120px" height="32px" radius="6px" />
          </Actions>
        </Section>
      </Container>
    )
  }

  if (error) {
    return (
      <Container>
        <Row>
          <LG isBold>Error</LG>
        </Row>
        <Row>
          <MD>{error}</MD>
        </Row>
        <Row>
          <PrimaryButton onClick={fetchData}>
            Retry
          </PrimaryButton>
        </Row>
      </Container>
    )
  }

  return (
    <Container>
      <Section>
        <SectionHeading>
          <LG isBold>Ticket</LG>
        </SectionHeading>
        <KeyValueTable>
          <tbody>
            <tr>
              <th><SM isBold>Email</SM></th>
              <td><MD>{ticketSummary.email || '—'}</MD></td>
            </tr>
            <tr>
              <th><SM isBold>Subject</SM></th>
              <td><MD>{ticketSummary.subject || '—'}</MD></td>
            </tr>
            <tr>
              <th><SM isBold>Description</SM></th>
              <td><MD>{ticketSummary.description || '—'}</MD></td>
            </tr>
          </tbody>
        </KeyValueTable>
      </Section>

      <Section>
        <SectionHeading>
          <LG isBold>Customer</LG>
        </SectionHeading>
        {notFound ? (
          <Alert role="status" aria-live="polite">Customer not found</Alert>
        ) : (
          <KeyValueTable>
            <tbody>
              <tr>
                <th><SM isBold>Name</SM></th>
                <td><MD>{customer?.name || '—'}</MD></td>
              </tr>
              <tr>
                <th><SM isBold>Company</SM></th>
                <td><MD>{customer?.company?.name || '—'}</MD></td>
              </tr>
              <tr>
                <th><SM isBold>City</SM></th>
                <td><MD>{customer?.address?.city || '—'}</MD></td>
              </tr>
              <tr>
                <th><SM isBold>Website</SM></th>
                <td><MD>{customer?.website || '—'}</MD></td>
              </tr>
            </tbody>
          </KeyValueTable>
        )}
      </Section>

      <Section>
        <SectionHeading>
          <LG isBold>Last 3 Posts</LG>
        </SectionHeading>
        {posts?.length ? (
          <List>
            {posts.map((p) => (
              <li key={p.id}>
                <MD as="span">{p.title}</MD>
              </li>
            ))}
          </List>
        ) : (
          <Alert role="status" aria-live="polite">No posts found</Alert>
        )}
      </Section>

      <Section>
        <SectionHeading>
          <LG isBold>Reply Draft</LG>
        </SectionHeading>
        <Row>
          <Col>
            <ToneLabel htmlFor="tone-select">Tone</ToneLabel>
            <ToneSelect id="tone-select" value={tone} onChange={(e) => setTone(e.target.value)}>
              <option value="Friendly">Friendly</option>
              <option value="Concise">Concise</option>
            </ToneSelect>
          </Col>
        </Row>
        <DraftBox>
          <MD>{draft}</MD>
        </DraftBox>

        <Actions>
          <PrimaryButton onClick={() => regenerateDraft()}>Regenerate</PrimaryButton>
          <NeutralButton onClick={onCopy}>Copy to Clipboard</NeutralButton>
          <SecondaryButton onClick={fetchData}>Refresh Data</SecondaryButton>
        </Actions>
      </Section>
    </Container>
  )
}

const Container = styled(Grid)`
  display: grid;
  gap: ${(props) => props.theme.space.md};
`

const Section = styled.div`
  border: 1px solid ${(p) => p.theme.palette.grey[300]};
  border-radius: ${(p) => p.theme.borderRadii.md};
  background: #fff;
  box-shadow: 0 1px 2px rgba(0,0,0,0.04);
  padding: ${(p) => p.theme.space.md};
`

const SectionHeading = styled.div`
  margin-bottom: ${(p) => p.theme.space.sm};
  color: ${(p) => p.theme.palette.green[800]};
  border-left: 3px solid ${(p) => p.theme.palette.green[400]};
  padding-left: ${(p) => p.theme.space.xs};
`

const DraftBox = styled.div`
  border: 1px solid ${(props) => props.theme.palette.grey[300]};
  border-radius: ${(props) => props.theme.borderRadii.md};
  padding: ${(props) => props.theme.space.sm};
  background: ${(props) => props.theme.palette.grey[100]};
  white-space: pre-wrap;
  min-height: 92px;
  margin-bottom: ${(props) => props.theme.space.sm};
`

// spacer no longer used

const ToneLabel = styled.label`
  display: block;
  margin-bottom: ${(props) => props.theme.space.xs};
  font-weight: 600;
`

const ToneSelect = styled.select`
  width: 100%;
  padding: ${(props) => props.theme.space.xs} ${(props) => props.theme.space.sm};
  border: 1px solid ${(props) => props.theme.palette.grey[300]};
  border-radius: ${(props) => props.theme.borderRadii.md};
  background: #fff;
  margin-bottom: ${(props) => props.theme.space.sm};
`

const KeyValueTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;

  th, td {
    text-align: left;
    vertical-align: top;
    padding: ${(p) => p.theme.space.xs} 0;
  }

  th {
    width: 30%;
    color: ${(p) => p.theme.palette.grey[700]};
  }
`

const List = styled.ul`
  margin: 0;
  padding-left: ${(p) => p.theme.space.md};
  display: grid;
  gap: ${(p) => p.theme.space.xs};
  list-style: disc;

  li {
    line-height: 1.4;
  }
`

const Actions = styled.div`
  margin-top: ${(p) => p.theme.space.sm};
  display: flex;
  flex-wrap: wrap;
  gap: ${(p) => p.theme.space.sm};

  > * {
    flex: 0 0 auto;
  }
`

const Alert = styled.div`
  border: 1px solid ${(p) => p.theme.palette.red[300]};
  background: ${(p) => p.theme.palette.red[100]};
  color: ${(p) => p.theme.palette.red[700]};
  border-radius: ${(p) => p.theme.borderRadii.md};
  padding: ${(p) => p.theme.space.sm};
`

const BaseButton = styled(Button)`
  && {
    border-radius: ${(p) => p.theme.borderRadii.md};
  }
`

const PrimaryButton = styled(BaseButton)`
  && {
    background-color: ${(p) => p.theme.palette.green[600]};
    border-color: ${(p) => p.theme.palette.green[600]};
    color: #fff;
    &:hover {
      background-color: ${(p) => p.theme.palette.green[700]};
      border-color: ${(p) => p.theme.palette.green[700]};
    }
  }
`

const SecondaryButton = styled(BaseButton)`
  && {
    background-color: ${(p) => p.theme.palette.green[100]};
    border-color: ${(p) => p.theme.palette.green[300]};
    color: ${(p) => p.theme.palette.green[800]};
    &:hover {
      background-color: ${(p) => p.theme.palette.green[200]};
      border-color: ${(p) => p.theme.palette.green[300]};
    }
  }
`

const NeutralButton = styled(BaseButton)`
  && {
    background-color: transparent;
    border-color: ${(p) => p.theme.palette.green[300]};
    color: ${(p) => p.theme.palette.green[800]};
    &:hover {
      background-color: ${(p) => p.theme.palette.green[100]};
    }
  }
`

const shimmer = keyframes`
  0% { background-position: -400px 0 }
  100% { background-position: 400px 0 }
`

const Skeleton = styled.div`
  height: ${(p) => p.height || '14px'};
  width: ${(p) => p.width || '100%'};
  border-radius: ${(p) => p.radius || p.theme.borderRadii.sm};
  background: linear-gradient(
    90deg,
    ${(p) => p.theme.palette.grey[200]} 25%,
    ${(p) => p.theme.palette.grey[100]} 37%,
    ${(p) => p.theme.palette.grey[200]} 63%
  );
  background-size: 800px 104px;
  animation: ${shimmer} 1.2s ease-in-out infinite;
`

const LinesWrapper = styled.div`
  display: grid;
  gap: ${(p) => p.theme.space.xs};
`

const SkeletonLines = ({ lines = 1 }) => {
  return (
    <LinesWrapper>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} width={i === lines - 1 ? '70%' : '100%'} />
      ))}
    </LinesWrapper>
  )
}

export default TicketSideBar
