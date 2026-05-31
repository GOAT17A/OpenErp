import React, { useEffect, useState } from 'react';

import myPipelineApiService from '../../services/myPipelineApiService';
import CrmDashboard from './crmdashboard';

// These should match the default stages in crmdashboard
const defaultStages = [
  { id: 1, name: 'New', color: '#2980b9' },
  { id: 2, name: 'Qualified', color: '#27ae60' },
  { id: 3, name: 'Proposition', color: '#f39c12' },
  { id: 4, name: 'Won', color: '#16a085' },
];
import { authService } from '../../services/authService';

const MyPipelineDashboard: React.FC = () => {

  const [userLeads, setUserLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);


  useEffect(() => {
    const user = authService.getCurrentUser();
    const userId = user ? Number(user.id) : null;
    if (!userId) {
      setError('No logged-in user found.');
      setLoading(false);
      return;
    }
    myPipelineApiService.getMyLeads(userId)
      .then(leads => {
        setUserLeads(leads);
        setLoading(false);
      })
      .catch(err => {
        setError('Failed to load leads: ' + (err?.message || err));
        setLoading(false);
        // eslint-disable-next-line no-console
        console.error('Error loading my pipeline leads:', err);
      });
  }, []);

  if (loading) return <div>Loading...</div>;
  if (error) return <div style={{ color: 'red', padding: 16 }}>{error}</div>;
  if (!userLeads || userLeads.length === 0) return <div style={{ padding: 16 }}>No leads found for your pipeline.</div>;

  // Map leads to the display shape expected by CrmDashboard
  const mappedLeads = userLeads.map(l => {
    let starCount = 0;
    if (l.priority === '1' || l.priority === 1) starCount = 1;
    else if (l.priority === '2' || l.priority === 2) starCount = 2;
    else if (l.priority === '3' || l.priority === 3) starCount = 3;
    // Handle stage_id: false (Odoo returns false for unset fields)
    let stageId: number | undefined = undefined;
    if (Array.isArray(l.stage_id)) stageId = l.stage_id[0];
    else if (typeof l.stage_id === 'number') stageId = l.stage_id;
    // Tag names: handle [id, name] or just id
    let tag = '';
    if (Array.isArray(l.tag_ids) && l.tag_ids.length > 0) {
      tag = l.tag_ids.map((t: any) => Array.isArray(t) ? t[1] : '').filter(Boolean).join(', ');
    }
    return {
      id: l.id,
      name: l.name,
      expected_revenue: l.expected_revenue || 0,
      company_name: l.partner_name || '',
      tag,
      priority: starCount,
      salesperson: l.user_id && Array.isArray(l.user_id) ? l.user_id[1] : '',
      salesperson_id: l.user_id && Array.isArray(l.user_id) ? l.user_id[0] : l.user_id,
      stage: stageId ? (defaultStages.find(s => s.id === stageId)?.name || '') : '',
      stage_id: stageId,
      partner_id: l.partner_id,
      email_from: l.email_from,
      phone: l.phone,
      expected_closing: l.expected_closing,
      contact_name: l.contact_name,
      job_position: l.job_position,
      mobile: l.mobile,
      street: l.street,
      street2: l.street2,
      city: l.city,
      state: l.state,
      zip: l.zip,
      country: l.country,
      website: l.website,
      campaign: l.campaign,
      medium: l.medium,
      source: l.source,
      referred_by: l.referred_by,
      tracking_company: l.tracking_company,
      sales_team: l.sales_team,
  day_open: l.day_open,
  day_close: l.day_close,
  };
  });

  return <CrmDashboard leadsOverride={mappedLeads} isMyPipeline rawLeads={userLeads} />;
}

export default MyPipelineDashboard;
