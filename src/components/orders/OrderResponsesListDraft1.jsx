import { useEffect, useRef, useState } from 'react'
import {
  faCircleNotch,
  faFileInvoiceDollar,
  faFlag,
  faMagnifyingGlass,
  faPen,
  faPlus,
  faTrash,
  faTriangleExclamation,
  faUsers,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import GSActionBar from '../../gs-lib/components/gs-action-bar'
import GSButton from '../../gs-lib/components/gs-button'
import GSinput from '../../gs-lib/components/gs-input'
import GSField from '../../gs-lib/components/gs-field'
import GSEmptyList from '../../gs-lib/components/gs-empty-list'
import GSPageBanner from '../../gs-lib/components/gs-page-banner'
import GSItemInfo from '../../gs-lib/components/gs-item-info'
import OrderResponsesFilterNav, { RESPONSE_CATEGORIES, CATEGORY_DESCRIPTIONS } from './OrderResponsesFilterNav.jsx'
import UnsavedAnswerBanner from './UnsavedAnswerBanner.jsx'
import { QUESTION_OPTIONS, isAnswerMissing, isNumberQuestion, occurrenceLabelFor, entityNameFor } from './orderUtils'
import './OrderFormResponses.scss'
import './OrderResponsesListDraft1.scss'

// Label for the button on the far right of a form tile's header — a player
// rolls up under their team the same way a team-level question does, so both
// read as "View Team"; a sponsor-level form reads "View Sponsor". A plain
// "Order Response" (no fillLevel) has no entity more specific than the order
// itself, so it gets no link here at all — that's what the separate
// "View Order" button (see `onViewOrder` below) is for instead.
function viewLinkLabelFor(fillLevel) {
  if (fillLevel === 'team' || fillLevel === 'player') return 'View Team'
  if (fillLevel === 'sponsor') return 'View Sponsor'
  return null
}

const SAVE_DELAY_MS = 1000
// Matches the confirmation flash duration used for an assigned slot in the
// Hole Assignments feature (see TournamentSchedulerPage.jsx's FLASH_MS).
const FLASH_MS = 3000

// Matches gs-button's own .disabled treatment ($disabled-background/
// $disabled in colors.scss) instead of just dimming the enabled colors, so a
// disabled Save reads the same as any other disabled button in the app.
function saveButtonStyle(canSave) {
  return canSave
    ? { background: '#232323', color: '#fff', cursor: 'pointer' }
    : { background: '#e5e5e5', color: '#a2a2a2', cursor: 'default' }
}

// Two-level grouping: a package (form occurrence label) can carry more than
// one form fill-out, and each of those can carry more than one question —
// the rendering below adapts to however many of each actually show up.
function groupResponses(responses) {
  const packages = []
  responses.forEach(entry => {
    let pkg = packages.find(p => p.packageName === entry.packageName)
    if (!pkg) {
      pkg = { packageName: entry.packageName, forms: [] }
      packages.push(pkg)
    }
    let form = pkg.forms.find(f => f.formName === entry.formName)
    if (!form) {
      form = { formName: entry.formName, questions: [] }
      pkg.forms.push(form)
    }
    form.questions.push(entry)
  })
  // A manually-added form's entries are always appended to the end of
  // order.formResponses (see TeamsListPage.jsx's/SponsorsListPage.jsx's
  // pickForm), so among manual forms, later encounter order here means more
  // recently added — float those to the top of their package's form list,
  // most-recent first, ahead of the real, order-linked forms (which keep
  // their own original relative order beneath them).
  packages.forEach(pkg => {
    const manual = pkg.forms.filter(f => f.questions[0]?.manuallyAdded)
    const real = pkg.forms.filter(f => !f.questions[0]?.manuallyAdded)
    pkg.forms = [...manual.reverse(), ...real]
  })
  return packages
}

function matchesQuery(entry, query) {
  if (!query) return true
  if (entry.question.toLowerCase().includes(query)) return true
  return entry.answers.some(
    a => a.respondent.toLowerCase().includes(query) || String(a.value).toLowerCase().includes(query)
  )
}

// 'all' shows every fillLevel — Team/Sponsor/Players narrow to their own
// occurrence type (see OrderResponsesFilterNav.jsx). A category can also be
// an array (e.g. ['team', 'player']) for a locked, multi-fillLevel scope —
// see `initialPackageName` below — that the filter nav itself never
// produces on its own.
function matchesCategory(entry, category) {
  if (!category || category === 'all') return true
  if (Array.isArray(category)) return category.includes(entry.fillLevel)
  return entry.fillLevel === category
}

// Which of a question's answer tiles to actually show for the current
// search and name filter — keeps every answer if the question itself
// matched the search (nothing to narrow down there), otherwise drops the
// respondents that don't match so only the relevant tiles show. Answers keep
// their original index (needed for editing/saving/flashing) even once the
// non-matching ones are filtered out.
function visibleAnswerEntries(entry, query, selectedName) {
  const indexed = entry.answers.map((answer, originalIndex) => ({ answer, originalIndex }))
  const forName = selectedName ? indexed.filter(({ answer }) => answer.respondent === selectedName) : indexed
  if (!query || entry.question.toLowerCase().includes(query)) return forName
  return forName.filter(
    ({ answer }) => answer.respondent.toLowerCase().includes(query) || String(answer.value).toLowerCase().includes(query)
  )
}

// Draft 1 riff — the "uncollapsed" package/form/question/answer view from
// OrderFormResponses.jsx, moved to its own searchable list page (reached via
// OrderFormResponsesSummaryDraft1's "View All") instead of an inline
// Hide/Show toggle. Search matches on question text, answer value, or
// respondent name; inline single-answer edit and per-form "Edit All" both
// still work exactly as they do in the order details view. Visually this
// page uses its own layout — a grey section per form occurrence, with each
// question inside it as its own white tile — rather than the nested-card
// style used in the order details view.
export default function OrderResponsesListDraft1({
  order,
  onEditResponses,
  onSaveAnswer,
  // The "View Team"/"View Sponsor" button on the far right of a form tile's
  // header — only meaningful when this page itself doesn't already know
  // which team/sponsor/player it's scoped to (reached via a plain Order
  // Details, not a team's/sponsor's own "Form Responses" row or one of their
  // player tiles — see `locked` below); a caller passes `null` instead of a
  // real handler whenever it's already scoped, which this omits the button
  // for entirely rather than leaving it clickable to nowhere.
  onViewFormAcrossOrders = null,
  // The "View Order" button on the far right of a form tile's header — jumps
  // to this order's own Order Details view. Only ever shown for a plain
  // "Order Response" form (no fillLevel, i.e. a question asked per order
  // rather than per team/sponsor/player) — a team/player/sponsor form always
  // shows its own "View Team"/"View Sponsor" link instead (see
  // `viewLinkLabelFor` above), never both at once. Also only meaningful when
  // this page isn't already showing that order's full context on its own
  // (reached via a team's/sponsor's own "Form Responses" row rather than a
  // plain Order Details); a caller passes `null` instead of a real handler
  // whenever it is, which omits the button entirely rather than linking back
  // to the screen already underneath it.
  onViewOrder = null,
  initialSelectedName = null,
  initialCategory = null,
  // Scopes the whole page down to one team's or sponsor's own package (see
  // the Team/Sponsor Overview "Form Responses" row in TeamsListPage.jsx/
  // SponsorsListPage.jsx/OrdersDraft1Page.jsx) — matched against each
  // response's own `packageName`, the same field that disambiguates a multi-
  // team or multi-sponsor order (see the ord-1005/ord-1006 comments in
  // mockTeams.js/mockOrders.js), so a bundled order only ever shows the one
  // entity's own forms.
  initialPackageName = null,
  // Permanently hides the filter switcher (see `showFilter` below) — passed
  // whenever a caller opened this page already scoped to one specific
  // entity/respondent (a team's or sponsor's own "Form Responses" row, a
  // Team Overview player tile, or an unassigned player's own card — see
  // `responsesOpenedDirectly` in TeamsListPage.jsx/SponsorsListPage.jsx),
  // since landing here already IS the filter — there's nothing left to
  // change away from. Kept independent of `initialPackageName` since an
  // unassigned player has no package of their own to lock to at all, but is
  // just as locked to their own one respondent. `onViewAllResponses`, when
  // given, adds a header action back to the unscoped, fully filterable view.
  locked = false,
  onViewAllResponses = null,
  // The team/sponsor/player's own display name — passed directly by the
  // caller (rather than reverse-engineered from `order.formResponses`,
  // which has nothing to reverse-engineer from when this entity has zero
  // responses yet) so the locked header and the "No Responses" empty state
  // below can both name this entity even before it's answered anything.
  entityDisplayName = null,
  // The "+ Add Response" action — opens a form picker scoped to this same
  // entity (see TeamsListPage.jsx's/SponsorsListPage.jsx's openFormsPicker).
  // Only offered when `locked`, since "add a response to X" only makes
  // sense once this page already knows which X.
  onAddResponse = null,
  // Label for the `onAddResponse` button — a caller scoped to one entity
  // type names it accordingly ("Add Sponsor Form", "Add Player Form", "Add
  // Team Form"); left generic for a caller not scoped that way.
  addResponseLabel = 'Add Response',
  // The trash button on the far right of every form tile's header — removes
  // that whole form's entries from this order. Passed the entryIndex list
  // for that form's own questions (into `order.formResponses`, same indices
  // `onSaveAnswer` already uses) rather than a name/id, so the parent
  // doesn't need to re-derive which entries belong to it.
  onDeleteForm = null,
  // Drops the search bar under the header — for a caller (the profile's team
  // and player forms) where the screen is already scoped small enough that
  // searching has nothing to do.
  hideSearch = false,
  // View only: answers can't be opened for editing.
  readOnly = false,
  // Filled with { save, discard } while an edited answer is unsaved, so a
  // caller can stop the screen being left without asking.
  pendingRef = null,
}) {
  const [search, setSearch] = useState('')
  // A caller that already knows the category (e.g. landing here from a
  // specific sponsor/team's own overview) passes it explicitly — only fall
  // back to inferring 'player' from a bare name when it doesn't, which is
  // the case for a player-only deep link (see viewTeamPlayerResponses in
  // OrdersDraft1Page.jsx).
  const [category, setCategory] = useState(initialCategory ?? (initialSelectedName ? 'player' : 'all'))
  const [selectedName, setSelectedName] = useState(initialSelectedName)
  const [filterNavOpen, setFilterNavOpen] = useState(false)
  const [editingAnswer, setEditingAnswer] = useState(null)
  const [isSaving, setIsSaving] = useState(false)
  const [flashedAnswers, setFlashedAnswers] = useState(new Set())
  const [showUnsavedBanner, setShowUnsavedBanner] = useState(false)
  // Set to a form's name when its trash button is clicked but the form is a
  // real, actually-submitted response (not `manuallyAdded`) — rather than
  // silently doing nothing, this surfaces the "linked to an order, can't be
  // deleted" warning banner below instead of calling onDeleteForm.
  const [linkedDeleteWarning, setLinkedDeleteWarning] = useState(null)
  const editingTileRef = useRef(null)

  // The trash button on a form section — a manually-added form is deleted
  // outright, but a real response is left alone and explained instead of
  // just being silently blocked by hiding the button.
  function handleDeleteFormClick(isManual, entryIndexes, formName) {
    if (isManual) {
      onDeleteForm(entryIndexes)
    } else {
      setLinkedDeleteWarning(formName)
    }
  }

  function selectCategory(value) {
    setCategory(value)
    setSelectedName(null)
    // A category with only one respondent (or none) has nothing left to
    // narrow down, so it applies directly and the nav collapses — same as a
    // one-round wave jumping straight to its round in Hole Assignments.
    setFilterNavOpen((namesByCategory[value]?.length ?? 0) > 1)
  }

  function selectName(name) {
    setSelectedName(name)
    setFilterNavOpen(false)
  }

  useEffect(() => {
    if (!pendingRef) return
    const dirty = editingAnswer && editingAnswer.draft !== editingAnswer.original
    pendingRef.current = dirty
      ? {
          save: () => onSaveAnswer(editingAnswer.entryIndex, editingAnswer.answerIndex, editingAnswer.draft),
          discard: () => { setEditingAnswer(null); setShowUnsavedBanner(false) },
        }
      : null
    return () => { pendingRef.current = null }
  })

  useEffect(() => {
    if (!editingAnswer) return

    // A dirty text/number draft doesn't get silently thrown away by
    // clicking elsewhere anymore — it surfaces the unsaved-changes banner
    // instead (see `showUnsavedBanner`), same "don't lose it" treatment as
    // Escape/the X button staying available. Skipped entirely mid-save (a
    // multiple-choice pick auto-saves right after setting `draft`, and that
    // brief window shouldn't flash the banner) and reset if the click lands
    // back inside the tile being edited.
    function handleClickOutside(e) {
      if (!editingTileRef.current || isSaving) return
      if (editingTileRef.current.contains(e.target)) {
        setShowUnsavedBanner(false)
        return
      }
      // A mousedown on a DIFFERENT answer tile is left alone here — that
      // tile's own onClick (via openAnswerTile) already handles it
      // completely once `click` fires. Cancelling here first would race
      // it: this runs on mousedown, before `click` is dispatched, so
      // closing the current tile now shrinks it and reflows the list
      // right before the browser hit-tests `click` — shifting whatever
      // tile is below the one just closed out from under an unmoved
      // pointer, so the click lands on the wrong tile (or nothing).
      // Skipping tiles here and letting `click` do the work sidesteps
      // that reflow entirely; only a genuinely-outside click (search bar,
      // header, blank space) is handled below.
      if (e.target.closest?.('.ord-form-response-answer')) return
      // With `pendingRef`, the panel's back / close asks on its own.
      if (pendingRef && e.target.closest?.('gs-side-panel-navigation, .app-side-panel-overlay, .app-side-panel-banner')) return
      if (editingAnswer.draft !== editingAnswer.original) {
        setShowUnsavedBanner(true)
      } else {
        cancelAnswerEdit()
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  })

  const fullResponses = initialPackageName
    ? order.formResponses.filter(entry => entry.packageName === initialPackageName)
    : order.formResponses
  const query = search.trim().toLowerCase()
  const filteredResponses = fullResponses.filter(entry => matchesQuery(entry, query) && matchesCategory(entry, category))
  const packages = groupResponses(filteredResponses)

  // A name filter can leave a form with no visible answers at all (e.g.
  // picking a player from one team hides the other team's Player Details
  // entirely) — drop those empty forms, and the whole package if every one
  // of its forms comes up empty.
  const visiblePackages = packages
    .map(pkg => ({
      packageName: pkg.packageName,
      forms: pkg.forms
        .map(form => ({
          form,
          entries: form.questions
            .map(entry => ({ entry, entryIndex: fullResponses.indexOf(entry) }))
            .filter(({ entry }) => visibleAnswerEntries(entry, query, selectedName).length > 0),
        }))
        .filter(({ entries }) => entries.length > 0),
    }))
    .filter(pkg => pkg.forms.length > 0)

  // Every respondent seen at each occurrence type, so the filter nav can
  // offer a second, "similar to players" pick whenever a Team or Sponsor
  // category actually has more than one to choose from (multiple teams or
  // multiple sponsors in the same order). The filter still keys off the
  // respondent's own name (that's who a Team/Sponsor answer's `answer`
  // actually belongs to), but nameLabelsByCategory maps that same name to
  // the team/sponsor's own name for anywhere it's displayed — see
  // entityNameFor in orderUtils.js.
  const namesByCategory = { team: [], sponsor: [], player: [] }
  const nameLabelsByCategory = { team: {}, sponsor: {}, player: {} }
  fullResponses.forEach(entry => {
    const names = namesByCategory[entry.fillLevel]
    if (!names) return
    entry.answers.forEach(a => {
      if (!names.includes(a.respondent)) names.push(a.respondent)
      nameLabelsByCategory[entry.fillLevel][a.respondent] = entityNameFor(order.id, entry.fillLevel, entry.packageName, a.respondent)
    })
  })

  // Only offer categories this order actually has occurrences of — e.g. no
  // Sponsor tab on an order with no sponsor forms at all — and skip the
  // whole filter when there's nothing to narrow down (a single occurrence
  // type makes "All" and that type identical), or when `locked` says this
  // page is already scoped to one specific entity/respondent.
  const presentFillLevels = new Set(fullResponses.map(entry => entry.fillLevel))
  const availableCategories = RESPONSE_CATEGORIES.filter(c => c.value === 'all' || presentFillLevels.has(c.value))
  const showFilter = !locked && presentFillLevels.size > 1

  // Whether anything in scope here actually came from a real order fill-out
  // rather than being added by hand (see TeamsListPage.jsx's/
  // SponsorsListPage.jsx's pickForm, or EventSitePackagesListPage.jsx's
  // handleAddResponseSave, which stamps a synthetic `manual-`-prefixed id in
  // place of a real order entirely). When every response in scope is
  // manually added, there's no real order behind any of it to jump out to —
  // "View All" only ever makes sense once at least one response is.
  const hasOrderLinkedResponse = !order.id.startsWith('manual-') && fullResponses.some(entry => !entry.manuallyAdded)

  const filterDescription = selectedName
    ? `${nameLabelsByCategory[category]?.[selectedName] ?? selectedName} Responses`
    : CATEGORY_DESCRIPTIONS[category]

  function cancelAnswerEdit() {
    if (isSaving) return
    setEditingAnswer(null)
    setShowUnsavedBanner(false)
  }

  // Tapping a tile while a different one is sitting on a dirty draft
  // shouldn't just abandon that draft and jump straight to the new tile —
  // same unsaved-changes banner as clicking outside entirely, just
  // triggered from inside the list instead of from the document-level
  // click-outside handler (which only ever sees the tile actually being
  // edited, not whichever tile got tapped next).
  function openAnswerTile(entryIndex, answerIndex, answer) {
    if (readOnly || isSaving) return
    if (editingAnswer && editingAnswer.draft !== editingAnswer.original) {
      setShowUnsavedBanner(true)
      return
    }
    setEditingAnswer({ entryIndex, answerIndex, draft: answer.value, original: answer.value })
  }

  // Confirmation flash for an answer that was just saved — same treatment as
  // an assigned slot in Hole Assignments: holds the "just saved" cyan-800 for
  // a beat, then fades back to the resting cyan-700 (see .is-flash below).
  function flashAnswer(entryIndex, answerIndex) {
    const key = `${entryIndex}-${answerIndex}`
    setFlashedAnswers(prev => new Set(prev).add(key))
    window.setTimeout(() => {
      setFlashedAnswers(prev => {
        const next = new Set(prev)
        next.delete(key)
        return next
      })
    }, FLASH_MS)
  }

  function saveAnswerEdit() {
    const { entryIndex, answerIndex, draft } = editingAnswer
    setIsSaving(true)
    setTimeout(() => {
      onSaveAnswer(entryIndex, answerIndex, draft)
      setEditingAnswer(null)
      setIsSaving(false)
      setShowUnsavedBanner(false)
      if (draft) flashAnswer(entryIndex, answerIndex)
    }, SAVE_DELAY_MS)
  }

  // Selecting a dropdown option is already a complete, deliberate choice —
  // unlike free text there's no "still typing" state to wait out — so it
  // saves immediately instead of waiting on a separate confirm button.
  function selectAnswerOption(entryIndex, answerIndex, value) {
    setEditingAnswer(prev => ({ ...prev, draft: value }))
    setIsSaving(true)
    setTimeout(() => {
      onSaveAnswer(entryIndex, answerIndex, value)
      setEditingAnswer(null)
      setIsSaving(false)
      if (value) flashAnswer(entryIndex, answerIndex)
    }, SAVE_DELAY_MS)
  }

  function renderAnswers(entry, entryIndex) {
    return (
      <div className="ord-form-response-answers">
        {visibleAnswerEntries(entry, query, selectedName).map(({ answer, originalIndex: j }) => {
          const isEditing = editingAnswer?.entryIndex === entryIndex && editingAnswer?.answerIndex === j
          const canSave = isEditing && !isSaving && editingAnswer.draft !== editingAnswer.original
          const isFlashing = flashedAnswers.has(`${entryIndex}-${j}`)
          const isMissing = !isEditing && isAnswerMissing(answer)

          return (
            <div
              className={`ord-form-response-answer${isEditing ? ' is-editing' : ''}${isSaving && isEditing ? ' is-saving' : ''}${isFlashing ? ' is-flash' : ''}${isMissing ? ' ordr1-answer-missing' : ''}`}
              key={j}
              ref={isEditing ? editingTileRef : null}
              onClick={() => !isEditing && openAnswerTile(entryIndex, j, answer)}
            >
              <div className="ord-form-response-answer-name">
                {entityNameFor(order.id, entry.fillLevel, entry.packageName, answer.respondent)}
              </div>
              {isEditing && QUESTION_OPTIONS[entry.question] ? (
                <GSField
                  label={entry.question}
                  isEditable
                  type="select"
                  options={QUESTION_OPTIONS[entry.question]}
                  selectedOption={QUESTION_OPTIONS[entry.question].find(o => o.value === editingAnswer.draft) ?? null}
                  onChange={option => selectAnswerOption(entryIndex, j, option?.value ?? '')}
                  isSearchable={false}
                  isDisabled={isSaving}
                  menuPortalTarget={document.body}
                  menuPosition="fixed"
                  disabled={isSaving}
                />
              ) : isEditing ? (
                <GSField
                  label={entry.question}
                  isEditable
                  type={isNumberQuestion(entry.question) ? 'number' : undefined}
                  value={editingAnswer.draft}
                  onChange={e => setEditingAnswer(prev => ({ ...prev, draft: e.target.value }))}
                  onSubmit={canSave ? saveAnswerEdit : undefined}
                  onKeyDown={e => e.key === 'Escape' && cancelAnswerEdit()}
                  rightTitle="Save"
                  rightIconClick={canSave ? saveAnswerEdit : undefined}
                  buttonStyle={saveButtonStyle(canSave)}
                  disabled={isSaving}
                  autoFocus
                />
              ) : (
                <div className="ord-form-response-answer-row">
                  {isMissing ? (
                    <div className="ordr1-answer-placeholder">No response yet</div>
                  ) : (
                    answer.value !== answer.respondent && (
                      <div className="ord-form-response-answer-value">{answer.value}</div>
                    )
                  )}
                </div>
              )}
              {isEditing && isSaving ? (
                <div className="ordr1-answer-meta">
                  <FontAwesomeIcon icon={faCircleNotch} className="ord-form-response-answer-saving-icon" />
                </div>
              ) : (
                !isEditing && !readOnly && (
                  <div className="ordr1-answer-meta">
                    <FontAwesomeIcon icon={faPen} className="ord-form-response-answer-edit-icon" />
                  </div>
                )
              )}
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <div className={`ordr1-list${readOnly ? ' ordr1-list--read-only' : ''}`}>
      {linkedDeleteWarning && (
        <GSPageBanner
          type="warning"
          title={
            <GSItemInfo
              icon={faTriangleExclamation}
              description={`"${linkedDeleteWarning}" can't be deleted — it's linked to an order.`}
            />
          }
          timeout={4000}
          timeoutAction={() => setLinkedDeleteWarning(null)}
        />
      )}

      <GSActionBar
        type="x-large-pad H3"
        header={
          showFilter ? (
            <>
              Form Responses
              <div className="ordr1-filter-switch">
                <span className="ordr1-filter-switch-name">{filterDescription}</span>
                <span className="ordr1-filter-switch-sep">|</span>
                <button
                  type="button"
                  className="ordr1-filter-switch-link"
                  onClick={() => setFilterNavOpen(v => !v)}
                >
                  {filterNavOpen ? 'Close' : 'Change'}
                </button>
              </div>
            </>
          ) : entityDisplayName ? (
            `${entityDisplayName} Form Responses`
          ) : (
            'Form Responses'
          )
        }
        pageActions={[
          ...(onAddResponse ? [{ buttonTitle: addResponseLabel, buttonIcon: faPlus, type: 'black', actionClick: onAddResponse }] : []),
          ...(onViewAllResponses && hasOrderLinkedResponse ? [{ buttonTitle: 'View All', type: 'light-grey', actionClick: onViewAllResponses }] : []),
        ]}
      />

      {showFilter && (
        <OrderResponsesFilterNav
          isOpen={filterNavOpen}
          categories={availableCategories}
          category={category}
          onSelectCategory={selectCategory}
          namesByCategory={namesByCategory}
          nameLabelsByCategory={nameLabelsByCategory}
          selectedName={selectedName}
          onSelectName={selectName}
        />
      )}

      <div className="ordr1-list-sticky">
        {showUnsavedBanner && editingAnswer && (
          <UnsavedAnswerBanner onSave={saveAnswerEdit} onDiscard={cancelAnswerEdit} isSaving={isSaving} />
        )}

        {!hideSearch && (
          <div className="ordr1-list-search">
            <GSinput
              leftIcon={faMagnifyingGlass}
              rightIcon={search ? faXmark : null}
              rightIconClick={() => setSearch('')}
              placeholder="Search..."
              textValue={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        )}
      </div>

      <div className="ordr1-list-body">
        {visiblePackages.length === 0 && !search && locked && onAddResponse ? (
          <GSEmptyList
            title="No Responses"
            detail={`${entityDisplayName} has not responded to any form questions.`}
            actions={[{ title: addResponseLabel, buttonIcon: faPlus, type: 'black', isFocusable: true, onClick: onAddResponse }]}
          />
        ) : visiblePackages.length === 0 ? (
          <div className="ordr1-list-empty">{search ? `No results for "${search}"` : 'No responses match this filter.'}</div>
        ) : (
          <div className="ordr1-list-groups">
            {visiblePackages.map(pkg => {
              // A manually-added form isn't really part of any purchased
              // package — `packageName` on it is just a convenient grouping
              // key (see TeamsListPage.jsx's/SponsorsListPage.jsx's
              // pickForm), so labeling the group with it would wrongly
              // imply it came from that real purchase. Skipped whenever
              // every form in the group is manually added — one with no
              // real team/sponsor package behind it at all (an unassigned
              // player) carries no packageName either, which already skips
              // this on its own.
              const hasRealForm = pkg.forms.some(({ entries }) => !entries[0]?.entry.manuallyAdded)
              return (
              <div className="ordr1-package" key={pkg.packageName ?? 'no-package'}>
                {pkg.packageName && hasRealForm && <div className="ordr1-package-label">{pkg.packageName}</div>}

                <div className="ordr1-forms">
                  {pkg.forms.map(({ form, entries }) => {
                    // A form added by hand (see TeamsListPage.jsx's/
                    // SponsorsListPage.jsx's pickForm) rather than filled out
                    // for real — every one of its questions carries the same
                    // flag, so checking the first is enough. The trash button
                    // below only ever shows for one of these — a real,
                    // actually-submitted response is never deletable from
                    // here. It still has a real team/sponsor behind it (see
                    // pickForm's own fillLevel/packageName), so it gets the
                    // exact same "View Team"/"View Sponsor" cross-link as a
                    // real form below rather than skipping it.
                    const isManual = !!entries[0]?.entry.manuallyAdded
                    const viewLinkLabel = onViewFormAcrossOrders
                      ? viewLinkLabelFor(form.questions[0]?.fillLevel)
                      : null
                    // "View Order" only ever shows up alongside a plain
                    // order-level form (no viewLinkLabel) — a team/player/
                    // sponsor form always has its own more specific
                    // "View Team"/"View Sponsor" link instead of it, never
                    // both at once. A manually-added form is always one of
                    // those (pickForm never adds a plain order-level one), so
                    // this never actually applies to it.
                    const showViewOrder = !isManual && !viewLinkLabel && !!onViewOrder
                    return (
                    <div className="ordr1-form-section" key={form.formName}>
                      <div className="ordr1-form-section-header">
                        <div className="ordr1-form-section-text">
                          <div className="ordr1-form-section-title">{form.formName}</div>
                          <div className="ordr1-form-section-subtitle">
                            <span className="ordr1-form-section-subtitle-text">
                              {occurrenceLabelFor(form.questions[0]?.fillLevel, entries[0]?.entry.answers.length ?? 1)}
                            </span>
                          </div>
                        </div>
                        {(viewLinkLabel || showViewOrder || onDeleteForm) && (
                          <div className="ordr1-form-section-actions">
                            {viewLinkLabel && (
                              <GSButton
                                type="white"
                                size="primary"
                                buttonIcon={viewLinkLabel === 'View Sponsor' ? faFlag : faUsers}
                                title={viewLinkLabel}
                                isFocusable
                                onClick={() => onViewFormAcrossOrders(form.formName, pkg.packageName)}
                              />
                            )}
                            {showViewOrder && (
                              <GSButton
                                type="white"
                                size="primary"
                                buttonIcon={faFileInvoiceDollar}
                                title="View Order"
                                isFocusable
                                onClick={() => onViewOrder(order.id)}
                              />
                            )}
                            {onDeleteForm && (
                              <GSButton
                                type="white icon"
                                size="primary"
                                buttonIcon={faTrash}
                                isFocusable
                                onClick={() =>
                                  handleDeleteFormClick(
                                    isManual,
                                    entries.map(({ entryIndex }) => entryIndex),
                                    form.formName
                                  )
                                }
                              />
                            )}
                          </div>
                        )}
                      </div>

                      <div className="ordr1-question-tiles">
                        {entries.map(({ entry, entryIndex }, i) => (
                          <div className="ordr1-question-tile" key={i}>
                            <div className="ordr1-question-title">{entry.question}</div>
                            {renderAnswers(entry, entryIndex)}
                          </div>
                        ))}
                      </div>
                    </div>
                    )
                  })}
                </div>
              </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
