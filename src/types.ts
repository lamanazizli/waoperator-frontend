export interface Operator {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'operator';
}

export interface Message {
  id: string;
  conversation_id: string;
  direction: 'in' | 'out';
  content: string;
  is_ai_draft: boolean;
  created_at: string;
}

export interface Conversation {
  id: string;
  customer_phone: string;
  customer_name?: string;
  channel: 'whatsapp' | 'instagram' | 'facebook';
  status: 'active' | 'closed';
  operator_name?: string;
  last_message?: string;
  last_message_time?: string;
  msg_count: number;
  ai_used: boolean;
  crm_added: boolean;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  color: string;
  is_active: boolean;
}

export interface Template {
  id: string;
  title: string;
  content: string;
  color: string;
  is_active: boolean;
  use_count: number;
}
