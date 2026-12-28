import { useEffect, useId, useMemo, useState } from 'react';
import { format } from 'date-fns';
import {
  Bell,
  CalendarOff,
  CheckCheck,
  ChevronDown,
  ChevronUp,
  CreditCard,
  Mail,
  Megaphone,
  MessageSquare,
  Phone,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { usePatientStore } from '@/modules/patients/store/patientStore';
import { notificationService } from '@/modules/notifications/services/notificationService';
import { useAuthStore } from '@/store/authStore';
import { useDoctorStore } from '@/store/doctorStore';
import { selectUnreadNotificationCount, useNotificationStore } from '@/store/notificationStore';
import { cn } from '@/utils/cn';

const presetTemplates = [
  {
    id: 'weekend-leave',
    label: 'Doctor Weekend (2 Days)',
    title: 'Doctor Weekend Leave Notice (Upcoming 2 Days)',
    awayDaysLabel: 'the upcoming 2 days (Weekend)',
    messageTemplate:
      'Dear {patientName}, please note that {doctorName} will be on weekend leave for {dates}. Regular consultations will resume after the weekend. For urgent medical assistance or rescheduling, please contact {clinicName}.',
  },
  {
    id: 'holiday-timing',
    label: 'Clinic Holiday / Timing',
    title: 'Clinic Schedule & Timing Update',
    awayDaysLabel: 'this upcoming weekend',
    messageTemplate:
      'Dear {patientName}, {clinicName} will follow revised consultation hours during {dates}. Please contact reception before visiting to confirm your slot.',
  },
  {
    id: 'health-camp',
    label: 'Health Checkup Camp',
    title: 'Preventive Health Checkup Drive',
    awayDaysLabel: 'this weekend (9:00 AM – 2:00 PM)',
    messageTemplate:
      'Dear {patientName}, {clinicName} is hosting a preventive health checkup camp led by {doctorName} on {dates}. Call reception to reserve a slot.',
  },
  {
    id: 'custom',
    label: 'Custom Notice',
    title: '',
    awayDaysLabel: 'upcoming 2 days',
    messageTemplate: '',
  },
];

const feedTabs = [
  { key: 'all', label: 'All messages' },
  { key: 'appointment', label: 'Appointment SMS' },
  { key: 'payment', label: 'Payment alerts' },
  { key: 'broadcast', label: 'Patient broadcasts' },
  { key: 'unread', label: 'Unread' },
];

export default function NotificationsPage() {
  const composerHeadingId = useId();
  const doctorFieldId = useId();
  const channelFieldId = useId();
  const audienceFieldId = useId();
  const datesFieldId = useId();
  const titleFieldId = useId();
  const messageFieldId = useId();
  const messageHelpId = useId();
  const searchFieldId = useId();

  const user = useAuthStore((state) => state.user);
  const patients = usePatientStore((state) => state.patients);
  const doctors = useDoctorStore((state) => state.doctors);

  const notifications = useNotificationStore((state) => state.notifications);
  const broadcasts = useNotificationStore((state) => state.broadcasts);
  const unreadCount = useNotificationStore(selectUnreadNotificationCount);
  const sendBroadcast = useNotificationStore((state) => state.sendBroadcast);
  const markAsRead = useNotificationStore((state) => state.markAsRead);
  const markAllAsRead = useNotificationStore((state) => state.markAllAsRead);
  const deleteNotification = useNotificationStore((state) => state.deleteNotification);

  const [activePreset, setActivePreset] = useState('weekend-leave');
  const [doctorId, setDoctorId] = useState('');
  const [channel, setChannel] = useState('WhatsApp & SMS');
  const [audience, setAudience] = useState('all');
  const [awayDaysLabel, setAwayDaysLabel] = useState(presetTemplates[0].awayDaysLabel);
  const [title, setTitle] = useState(presetTemplates[0].title);
  const [messageTemplate, setMessageTemplate] = useState(presetTemplates[0].messageTemplate);
  const [selectedIds, setSelectedIds] = useState(() => patients.map((p) => p.id));
  const [showRecipients, setShowRecipients] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [sending, setSending] = useState(false);

  const [activeTab, setActiveTab] = useState('all');
  const [recipientFilter, setRecipientFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [expandedBroadcastId, setExpandedBroadcastId] = useState(null);

  const selectedDoctor = doctors.find((d) => d.id === doctorId);
  const doctorName = selectedDoctor?.fullName || 'All Clinic Doctors';

  const audiencePatients = useMemo(() => {
    if (audience === 'active') return patients.filter((p) => p.status === 'Active');
    if (audience === 'inactive') return patients.filter((p) => p.status === 'Inactive');
    return patients;
  }, [audience, patients]);

  useEffect(() => {
    if (audience !== 'custom') {
      setSelectedIds(audiencePatients.map((p) => p.id));
    }
  }, [audience, audiencePatients]);

  const targetRecipients = useMemo(() => {
    if (audience === 'custom') {
      const idSet = new Set(selectedIds);
      return patients.filter((p) => idSet.has(p.id));
    }
    return audiencePatients;
  }, [audience, audiencePatients, patients, selectedIds]);

  const previewPatient = targetRecipients[0] || patients[0];
  const previewText = useMemo(() => {
    if (!previewPatient || !messageTemplate.trim()) return '';
    return notificationService.formatBroadcastText(messageTemplate, {
      patient: previewPatient,
      doctorName,
      awayDaysLabel,
    });
  }, [awayDaysLabel, doctorName, messageTemplate, previewPatient]);

  const applyPreset = (preset) => {
    setActivePreset(preset.id);
    setTitle(preset.title);
    setAwayDaysLabel(preset.awayDaysLabel);
    setMessageTemplate(preset.messageTemplate);
    setFormErrors({});
  };

  const togglePatient = (id) => {
    setAudience('custom');
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  };

  const handleBroadcastSubmit = (event) => {
    event.preventDefault();
    const errors = {};
    if (!title.trim()) errors.title = 'Enter a message subject or title.';
    if (!messageTemplate.trim()) errors.message = 'Enter the message to send to patients.';
    if (!targetRecipients.length) errors.recipients = 'Select at least one existing patient.';

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setSending(true);
    try {
      const record = sendBroadcast({
        title,
        messageTemplate,
        doctorId,
        doctorName,
        awayDaysLabel,
        channel,
        audience:
          audience === 'all'
            ? 'All Existing Patients'
            : audience === 'active'
              ? 'Active Patients Only'
              : audience === 'inactive'
                ? 'Inactive Patients Only'
                : 'Selected Patients',
        recipients: targetRecipients,
        senderName: user?.name || 'Clinic Staff',
        senderRole: user?.role || 'admin',
      });
      toast.success(`Common message sent to ${record.recipientCount} existing patients!`);
      setExpandedBroadcastId(record.id);
      setFormErrors({});
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSending(false);
    }
  };

  const filteredNotifications = useMemo(() => {
    const q = query.trim().toLowerCase();
    return notifications.filter((item) => {
      if (activeTab === 'appointment' && item.category !== 'appointment') return false;
      if (activeTab === 'payment' && item.category !== 'payment') return false;
      if (activeTab === 'broadcast' && item.category !== 'broadcast') return false;
      if (activeTab === 'unread' && item.read) return false;
      if (recipientFilter !== 'all' && item.recipientType !== recipientFilter) return false;
      if (!q) return true;
      return [
        item.title,
        item.message,
        item.recipientName,
        item.recipientContact,
        item.invoiceCode,
        item.patientCode,
      ].some((val) => String(val || '').toLowerCase().includes(q));
    });
  }, [activeTab, notifications, query, recipientFilter]);

  const paymentAlertCount = notifications.filter((item) => item.category === 'payment').length;

  return (
    <section className="page-enter space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Message Center & Notifications
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Broadcast common clinic notices to all existing patients and monitor Admin & Patient payment confirmations.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => {
            markAllAsRead();
            toast.success('All alerts marked as read');
          }}
          disabled={unreadCount === 0}
        >
          <CheckCheck className="h-4 w-4" />
          Mark all read ({unreadCount})
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        {[
          { label: 'Existing Patients', value: patients.length, icon: Users, squircle: 'bg-gradient-to-br from-[#0B5261] to-[#17A2B8] text-white shadow-lg shadow-cyan-900/20', aura: 'from-cyan-500/15 to-transparent' },
          { label: 'Unread Alerts', value: unreadCount, icon: Bell, squircle: 'bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/25', aura: 'from-amber-500/15 to-transparent' },
          { label: 'Payment Messages', value: paymentAlertCount, icon: CreditCard, squircle: 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25', aura: 'from-emerald-500/15 to-transparent' },
          { label: 'Common Broadcasts', value: broadcasts.length, icon: Megaphone, squircle: 'bg-gradient-to-br from-sky-500 to-cyan-500 text-white shadow-lg shadow-sky-500/25', aura: 'from-sky-500/15 to-transparent' },
        ].map(({ label, value, icon: Icon, squircle, aura }) => (
          <Card key={label} variant="interactive" className="group">
            <div className={`pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-gradient-to-br ${aura} opacity-75 blur-2xl transition-transform duration-500 group-hover:scale-125`} aria-hidden="true" />
            <CardContent className="relative flex items-center gap-3.5 p-4">
              <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3 ${squircle}`}>
                <Icon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/85">{label}</p>
                <p className="mt-0.5 text-xl font-extrabold tracking-tight text-foreground tabular-nums">{value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,1.2fr)]">
        <Card className="h-fit">
          <CardHeader className="border-b border-border bg-muted/30">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
                <Megaphone className="h-5 w-5" />
              </span>
              <div>
                <h2 id={composerHeadingId} className="text-lg font-semibold tracking-tight text-foreground">
                  Common Patient Message Center
                </h2>
                <CardDescription>
                  Send one notice to all existing patients (e.g., doctor on weekend leave for upcoming 2 days).
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="pt-5">
            <div className="mb-5">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Quick clinic templates
              </p>
              <div className="flex flex-wrap gap-2">
                {presetTemplates.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors',
                      activePreset === preset.id
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-card text-foreground hover:border-primary/40 hover:bg-mint',
                    )}
                  >
                    {preset.id === 'weekend-leave' && <CalendarOff className="h-3.5 w-3.5" />}
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <form aria-labelledby={composerHeadingId} onSubmit={handleBroadcastSubmit} className="space-y-4" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor={doctorFieldId} className="mb-1.5 block text-xs font-semibold">
                    Doctor / Notice scope
                  </label>
                  <Select
                    id={doctorFieldId}
                    value={doctorId}
                    onChange={(event) => setDoctorId(event.target.value)}
                  >
                    <option value="">All Clinic Doctors</option>
                    {doctors.map((doctor) => (
                      <option key={doctor.id} value={doctor.id}>
                        {doctor.fullName} · {doctor.specialization}
                      </option>
                    ))}
                  </Select>
                </div>

                <div>
                  <label htmlFor={channelFieldId} className="mb-1.5 block text-xs font-semibold">
                    Delivery channel
                  </label>
                  <Select
                    id={channelFieldId}
                    value={channel}
                    onChange={(event) => setChannel(event.target.value)}
                  >
                    <option value="WhatsApp & SMS">WhatsApp & SMS</option>
                    <option value="WhatsApp">WhatsApp only</option>
                    <option value="SMS">SMS only</option>
                    <option value="Email & SMS">Email & SMS</option>
                  </Select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor={audienceFieldId} className="mb-1.5 block text-xs font-semibold">
                    Recipients
                  </label>
                  <Select
                    id={audienceFieldId}
                    value={audience}
                    onChange={(event) => setAudience(event.target.value)}
                  >
                    <option value="all">All Existing Patients ({patients.length})</option>
                    <option value="active">
                      Active Patients Only ({patients.filter((p) => p.status === 'Active').length})
                    </option>
                    <option value="inactive">
                      Inactive Patients ({patients.filter((p) => p.status === 'Inactive').length})
                    </option>
                    <option value="custom">Custom Patient Selection ({selectedIds.length})</option>
                  </Select>
                </div>

                <div>
                  <label htmlFor={datesFieldId} className="mb-1.5 block text-xs font-semibold">
                    Days / Weekend dates
                  </label>
                  <Input
                    id={datesFieldId}
                    value={awayDaysLabel}
                    onChange={(event) => setAwayDaysLabel(event.target.value)}
                    placeholder="e.g. upcoming 2 days (Sat–Sun)"
                  />
                </div>
              </div>

              <div>
                <label htmlFor={titleFieldId} className="mb-1.5 block text-xs font-semibold">
                  Notice subject <span className="text-danger">*</span>
                </label>
                <Input
                  id={titleFieldId}
                  required
                  value={title}
                  aria-invalid={Boolean(formErrors.title)}
                  onChange={(event) => {
                    setTitle(event.target.value);
                    if (formErrors.title) setFormErrors((e) => ({ ...e, title: undefined }));
                  }}
                  placeholder="e.g. Doctor Weekend Leave Notice"
                />
                {formErrors.title && (
                  <p className="mt-1 text-xs font-medium text-red-600">{formErrors.title}</p>
                )}
              </div>

              <div>
                <label htmlFor={messageFieldId} className="mb-1.5 block text-xs font-semibold">
                  Common message to patients <span className="text-danger">*</span>
                </label>
                <Textarea
                  id={messageFieldId}
                  rows={4}
                  required
                  value={messageTemplate}
                  aria-describedby={messageHelpId}
                  aria-invalid={Boolean(formErrors.message)}
                  onChange={(event) => {
                    setMessageTemplate(event.target.value);
                    if (formErrors.message) setFormErrors((e) => ({ ...e, message: undefined }));
                  }}
                  placeholder="Write your announcement to existing patients..."
                />
                <p id={messageHelpId} className="mt-1.5 text-[11px] text-muted-foreground">
                  Personalization tokens: <code>{'{patientName}'}</code>, <code>{'{doctorName}'}</code>,{' '}
                  <code>{'{dates}'}</code>, <code>{'{clinicName}'}</code>
                </p>
                {formErrors.message && (
                  <p className="mt-1 text-xs font-medium text-red-600">{formErrors.message}</p>
                )}
              </div>

              {previewText && (
                <div className="rounded-xl border border-primary/20 bg-mint/50 p-3.5 text-xs">
                  <p className="font-semibold text-primary">
                    Preview for {previewPatient?.fullName} ({previewPatient?.mobile})
                  </p>
                  <p className="mt-1 leading-5 text-foreground">{previewText}</p>
                </div>
              )}

              <div className="rounded-xl border border-border">
                <button
                  type="button"
                  onClick={() => setShowRecipients((open) => !open)}
                  aria-expanded={showRecipients}
                  className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-semibold text-foreground hover:bg-muted/40"
                >
                  <span>
                    Target existing patients: {targetRecipients.length} of {patients.length} selected
                  </span>
                  {showRecipients ? (
                    <ChevronUp className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  )}
                </button>
                {showRecipients && (
                  <div className="max-h-56 divide-y divide-border overflow-y-auto border-t border-border">
                    {patients.map((patient) => {
                      const checked = targetRecipients.some((p) => p.id === patient.id);
                      return (
                        <label
                          key={patient.id}
                          className="flex cursor-pointer items-center justify-between gap-3 px-4 py-2.5 text-xs hover:bg-muted/40"
                        >
                          <div className="flex items-center gap-2.5">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => togglePatient(patient.id)}
                              className="h-4 w-4 accent-primary"
                            />
                            <div>
                              <p className="font-semibold text-foreground">
                                {patient.fullName}{' '}
                                <span className="font-normal text-muted-foreground">({patient.patientId})</span>
                              </p>
                              <p className="text-[11px] text-muted-foreground">{patient.mobile}</p>
                            </div>
                          </div>
                          <span
                            className={cn(
                              'rounded-full px-2 py-0.5 text-[10px] font-semibold',
                              patient.status === 'Active'
                                ? 'bg-mint text-primary'
                                : 'bg-muted text-muted-foreground',
                            )}
                          >
                            {patient.status}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
              {formErrors.recipients && (
                <p className="text-xs font-medium text-red-600">{formErrors.recipients}</p>
              )}

              <Button type="submit" size="lg" className="w-full" disabled={sending}>
                <Send className="h-4 w-4" />
                {sending
                  ? 'Sending broadcast...'
                  : `Send to ${targetRecipients.length} existing ${targetRecipients.length === 1 ? 'patient' : 'patients'}`}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-5">
          {broadcasts.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <h2 className="flex items-center gap-2 text-base font-semibold tracking-tight text-foreground">
                  <Megaphone className="h-4 w-4 text-primary" />
                  Recent common broadcasts ({broadcasts.length})
                </h2>
                <CardDescription>
                  Click any campaign to inspect every patient who received the notice.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {broadcasts.slice(0, 5).map((campaign) => {
                  const isOpen = expandedBroadcastId === campaign.id;
                  return (
                    <div key={campaign.id} className="rounded-xl border border-border bg-muted/20 p-3.5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-mint px-2 py-0.5 text-[10px] font-bold text-primary">
                              {campaign.broadcastId}
                            </span>
                            <span className="text-xs text-muted-foreground">{campaign.channel}</span>
                          </div>
                          <p className="mt-1 text-sm font-semibold text-foreground">{campaign.title}</p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {campaign.doctorName} · {campaign.awayDaysLabel} · Sent to{' '}
                            <strong>{campaign.recipientCount}</strong> patients
                          </p>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setExpandedBroadcastId(isOpen ? null : campaign.id)}
                        >
                          {isOpen ? 'Hide list' : 'Recipients'}
                        </Button>
                      </div>
                      {isOpen && (
                        <div className="mt-3 max-h-48 space-y-1.5 overflow-y-auto border-t border-border pt-3">
                          {campaign.deliveries.map((delivery) => (
                            <div
                              key={delivery.id}
                              className="flex items-center justify-between gap-2 rounded-lg bg-card px-3 py-2 text-xs"
                            >
                              <div className="min-w-0">
                                <p className="truncate font-semibold text-foreground">
                                  {delivery.patientName} ({delivery.patientCode})
                                </p>
                                <p className="truncate text-[11px] text-muted-foreground">{delivery.mobile}</p>
                              </div>
                              <span className="shrink-0 rounded-full bg-mint px-2 py-0.5 text-[10px] font-semibold text-primary">
                                {delivery.status}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          )}

          <Card className="overflow-hidden">
            <CardHeader className="border-b border-border pb-4">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h2 className="flex items-center gap-2 text-base font-semibold tracking-tight text-foreground">
                    <MessageSquare className="h-4 w-4 text-primary" />
                    Notification & Message Log
                  </h2>
                  <CardDescription>
                    Admin alerts, patient payment confirmations, and broadcast deliveries.
                  </CardDescription>
                </div>
                <Select
                  value={recipientFilter}
                  onChange={(event) => setRecipientFilter(event.target.value)}
                  className="w-full sm:w-44"
                  aria-label="Filter by recipient"
                >
                  <option value="all">All Recipients</option>
                  <option value="admin">Admin Only</option>
                  <option value="patient">Patients Only</option>
                </Select>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {feedTabs.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={cn(
                      'rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                      activeTab === tab.key
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <search className="mt-3 block">
                <label htmlFor={searchFieldId} className="sr-only">
                  Search notifications and messages
                </label>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    id={searchFieldId}
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search patient, invoice ID, or message..."
                    className="pl-9"
                  />
                </div>
              </search>
            </CardHeader>

            <CardContent className="max-h-[620px] divide-y divide-border overflow-y-auto p-0">
              {filteredNotifications.length ? (
                filteredNotifications.map((item) => {
                  const isAdminTarget = item.recipientType === 'admin';
                  return (
                    <article
                      key={item.id}
                      className={cn('p-4 transition-colors', !item.read && 'bg-mint/35')}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={cn(
                                'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase',
                                isAdminTarget
                                  ? 'bg-dark-green text-white'
                                  : 'bg-mint text-primary',
                              )}
                            >
                              {isAdminTarget ? (
                                <ShieldCheck className="h-3 w-3" />
                              ) : (
                                <UserCheck className="h-3 w-3" />
                              )}
                              {isAdminTarget ? 'To: Admin' : 'To: Patient'}
                            </span>
                            <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                              {item.channel}
                            </span>
                            {!item.read && (
                              <span className="inline-flex h-2 w-2 rounded-full bg-primary" title="Unread" />
                            )}
                          </div>

                          <h3 className="mt-1.5 text-sm font-semibold text-foreground">{item.title}</h3>
                          <p className="mt-1 text-xs leading-5 text-muted-foreground">{item.message}</p>

                          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
                            <span className="font-medium text-foreground">{item.recipientName}</span>
                            {item.recipientContact && (
                              <span className="inline-flex items-center gap-1">
                                {item.recipientContact.includes('@') ? (
                                  <Mail className="h-3 w-3" />
                                ) : (
                                  <Phone className="h-3 w-3" />
                                )}
                                {item.recipientContact}
                              </span>
                            )}
                            <span>{format(new Date(item.createdAt), 'd MMM yyyy, h:mm a')}</span>
                          </div>

                          {(item.invoiceId || item.patientId) && (
                            <div className="mt-2 flex flex-wrap gap-3 text-xs font-semibold">
                              {item.invoiceId && (
                                <Link
                                  to={`/billing/invoices/${item.invoiceId}`}
                                  className="text-primary hover:underline"
                                >
                                  Open invoice {item.invoiceCode}
                                </Link>
                              )}
                              {item.patientId && (
                                <Link
                                  to={`/patients/${item.patientId}`}
                                  className="text-primary hover:underline"
                                >
                                  View patient
                                </Link>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="flex shrink-0 flex-col gap-1">
                          {!item.read && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 px-2 text-xs text-primary"
                              onClick={() => markAsRead(item.id)}
                            >
                              Mark read
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 self-end text-muted-foreground hover:text-red-600"
                            onClick={() => deleteNotification(item.id)}
                            aria-label="Delete notification"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    </article>
                  );
                })
              ) : (
                <div className="flex min-h-56 flex-col items-center justify-center p-8 text-center">
                  <Bell className="h-9 w-9 text-primary/35" />
                  <p className="mt-3 text-sm font-semibold text-foreground">No matching messages</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Try changing filters or send a common broadcast from the composer.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
