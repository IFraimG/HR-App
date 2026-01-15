import { fetchTestFull, useTestFull } from "@entities/test";
import { RankedCandidate, transformApplicationToRankedCandidate } from "@entities/vacancy";
import { BackendApplicationResponse } from "@shared/api";
import { apiClient } from "@shared/config/api";


export const fetchRankedCandidates = async (vacancyId: string): Promise<RankedCandidate[]> => {
    if (!vacancyId || vacancyId.trim() === '') {
      throw new Error('Vacancy ID is required');
    }
    try {
      const response = await apiClient.get<BackendApplicationResponse[]>(
        `/applications/vacancy/${vacancyId}`
      );
      if (!response || !response.data) {
        return [];
      }
      if (!Array.isArray(response.data)) {
        return [];
      }

      // very very КОСТЫЛЬ!
      const arrData = []
      for (const item of response.data) {
        if (item.test_id != null) {
          const testData = await fetchTestFull(item?.test_id)
          console.log("testData", testData)
          console.log("item", item)
          arrData.push({...item, json_logs: {
            ...item.json_logs, 
            request_data: { 
              vacancy: {...item.json_logs.request_data?.vacancy}, 
              candidate: {
                experience: item.json_logs.request_data?.candidate.experience,
                about_me: item.json_logs.request_data?.candidate.about_me,
                skills: item.json_logs.request_data?.candidate.skills,
                description_experience: item.json_logs.request_data?.candidate.description_experience,
              },
              // ...item.json_logs.request_data,
              test: {
                questions: [
                  ...testData.questions.map(questionItem => {
                    
                    const answerUser = item?.test_answers != null ? item?.test_answers.find((itemAnswerUser: any) => questionItem.id == itemAnswerUser.question_id).answer : ""
                    return { 
                      question: questionItem.title, 
                      expectation: questionItem?.expectation != null ? questionItem?.expectation : (
                        questionItem.correct_answers != null && questionItem.correct_answers.length > 0 ? questionItem.correct_answers[0] : ''
                      ),
                      answer: answerUser
                    }
                  })
                ]
              }
            } 
          } })
        }
      }
      console.log("arrData", arrData)
      return arrData.map(transformApplicationToRankedCandidate);
    } catch (error: any) {
      console.log(error)
      // If it's a 404 or empty result, return empty array instead of throwing
      if (error.response?.status === 404) {
        return [];
      }
      throw error;
    }
}