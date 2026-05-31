import axiosInstance from './axiosInstance';

export interface AllTask {
  id: number;
  name: string;
  project_id: [number, string] | false;
  user_ids: Array<[number, string]> | false;
  company_id: [number, string] | false;
  effective_hours: number;
  progress: number;
  activity_summary: string;
  activity_type_id: [number, string] | false;
  tag_ids: Array<[number, string]> | false;
  stage_id: [number, string] | false;
  date_deadline?: string | null;
  allocated_hours?: number;
}

export async function fetchAllTasks(): Promise<AllTask[]> {
  const response = await axiosInstance.post('/web/dataset/call_kw/project.task', {
    jsonrpc: "2.0",
    method: "call",
    params: {
      model: "project.task",
      method: "search_read",
      args: [
        [],
        [
          "name",
          "project_id",
          "user_ids",
          "company_id",
          "effective_hours",
          "progress",
          "activity_summary",
          "activity_type_id",
          "tag_ids",
          "stage_id",
          "date_deadline",
          "allocated_hours"
        ]
      ],
      kwargs: {
        order: "create_date desc"
      }
    },
    id: 1
  });

  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}