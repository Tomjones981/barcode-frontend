import React, { useEffect, useMemo, useState } from "react";
import axiosClient from "../../../../api/axiosClient";

const Display_Sub = () => {
  const [subjects, setSubjects] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("create");
  const [formId, setFormId] = useState(null);
  const [formDeptId, setFormDeptId] = useState("");
  const [formCode, setFormCode] = useState("");
  const [formName, setFormName] = useState("");
  const [formUnits, setFormUnits] = useState("");
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const filteredSubjects = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return subjects;
    return subjects.filter((subject) =>
      subject.subject_name.toLowerCase().includes(query) ||
      subject.subject_code.toLowerCase().includes(query) ||
      subject.department?.department_name.toLowerCase().includes(query) ||
      subject.units.toString().includes(query)
    );
  }, [subjects, search]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, itemsPerPage]);

  const totalPages = Math.ceil(filteredSubjects.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedSubjects = filteredSubjects.slice(startIndex, startIndex + itemsPerPage);

  useEffect(() => {
    fetchSubjects();
    fetchDepartments();
  }, []);

  const fetchSubjects = async () => {
    setLoading(true);
    try {
      const response = await axiosClient.get("/subjects");
      setSubjects(response.data.data || response.data);
    } catch (error) {
      console.error("Error fetching subjects:", error);
      setFormError("Failed to load subjects.");
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const response = await axiosClient.get("/departments");
      setDepartments(response.data.data || response.data);
    } catch (error) {
      console.error("Error fetching departments:", error);
    }
  };

  const resetForm = () => {
    setFormId(null);
    setFormDeptId("");
    setFormCode("");
    setFormName("");
    setFormUnits("");
    setFormError("");
  };

  const openCreateModal = () => {
    resetForm();
    setModalMode("create");
    setIsModalOpen(true);
  };

  const openEditModal = (subject) => {
    setFormId(subject.id);
    setFormDeptId(subject.dept_id.toString());
    setFormCode(subject.subject_code);
    setFormName(subject.subject_name);
    setFormUnits(subject.units.toString());
    setFormError("");
    setModalMode("edit");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    resetForm();
  };

  const validateForm = () => {
    if (!formDeptId) {
      setFormError("Department is required.");
      return false;
    }
    if (!formCode.trim()) {
      setFormError("Subject code is required.");
      return false;
    }
    if (!formName.trim()) {
      setFormError("Subject name is required.");
      return false;
    }
    if (!formUnits || parseInt(formUnits, 10) <= 0) {
      setFormError("Units must be a positive integer.");
      return false;
    }

    const duplicate = subjects.find(
      (subject) =>
        subject.subject_code.toLowerCase().trim() === formCode.toLowerCase().trim() &&
        subject.id !== formId
    );

    if (duplicate) {
      setFormError("A subject with this code already exists.");
      return false;
    }

    setFormError("");
    return true;
  };

  const saveSubject = async () => {
    if (!validateForm()) return;

    setSubmitting(true);

    try {
      const data = {
        dept_id: parseInt(formDeptId, 10),
        subject_code: formCode.trim(),
        subject_name: formName.trim(),
        units: parseInt(formUnits, 10),
      };

      if (modalMode === "create") {
        await axiosClient.post("/subjects", data);
      } else {
        await axiosClient.put(`/subjects/${formId}`, data);
      }

      fetchSubjects();
      closeModal();
    } catch (error) {
      console.error("Error saving subject:", error);
      if (error.response && error.response.data && error.response.data.errors) {
        const errors = error.response.data.errors;
        setFormError(Object.values(errors).flat().join(" "));
      } else {
        setFormError("Failed to save subject.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const deleteSubject = async (subject) => {
    const confirmed = window.confirm(`Delete subject \"${subject.subject_name}\"? This action cannot be undone.`);
    if (!confirmed) return;

    try {
      await axiosClient.delete(`/subjects/${subject.id}`);
      fetchSubjects();
    } catch (error) {
      console.error("Error deleting subject:", error);
      setFormError("Failed to delete subject.");
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">Subjects</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Manage your subject list 1 add, edit, or remove subjects.</p>
        </div>
        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          <span className="font-medium">+ Create subject</span>
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 shadow-sm rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-2 w-full md:w-1/2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-200">Search</span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search subjects..."
              className="flex-1 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-sm text-gray-800 dark:text-gray-100 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredSubjects.length)} of {filteredSubjects.length} subjects
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-900">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">#</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Department</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Subject Code</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Subject Name</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Units</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Created</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-sm text-gray-500 dark:text-gray-400">Loading subjects...</td>
                </tr>
              ) : paginatedSubjects.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-sm text-gray-500 dark:text-gray-400">No subjects found. Add a new subject to get started.</td>
                </tr>
              ) : (
                paginatedSubjects.map((subject, idx) => (
                  <tr key={subject.id} className="hover:bg-gray-50 dark:hover:bg-gray-900">
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">{startIndex + idx + 1}</td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-gray-100">{subject.department ? subject.department.department_code : 'N/A'}</td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">{subject.subject_code}</td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-gray-100">{subject.subject_name}</td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">{subject.units}</td>
                    <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">{new Date(subject.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</td>
                    <td className="px-6 py-4 text-right text-sm font-medium space-x-2">
                      <button onClick={() => openEditModal(subject)} className="inline-flex items-center px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600 transition">Edit</button>
                      <button onClick={() => deleteSubject(subject)} className="inline-flex items-center px-3 py-1.5 rounded-lg bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900 transition">Delete</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {filteredSubjects.length > 0 && (
          <div className="flex items-center justify-between px-5 py-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-4">
              <div className="text-sm text-gray-500 dark:text-gray-400">Page {currentPage} of {totalPages}</div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500 dark:text-gray-400">Show</span>
                <select value={itemsPerPage} onChange={(e) => setItemsPerPage(Number(e.target.value))} className="rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-sm text-gray-800 dark:text-gray-100 px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                  <option value={1000}>1000</option>
                </select>
                <span className="text-sm text-gray-500 dark:text-gray-400">per page</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setCurrentPage(Math.max(1, currentPage - 1))} disabled={currentPage === 1} className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition disabled:opacity-50 disabled:cursor-not-allowed">Previous</button>
              <button onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))} disabled={currentPage === totalPages} className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition disabled:opacity-50 disabled:cursor-not-allowed">Next</button>
            </div>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-6 bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{modalMode === 'create' ? 'Create Subject' : 'Edit Subject'}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">{modalMode === 'create' ? 'Use this form to add a new subject.' : 'Edit the subject details and save changes.'}</p>
              </div>
              <button onClick={closeModal} className="inline-flex items-center justify-center rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition" aria-label="Close modal">
                <span className="text-xl">×</span>
              </button>
            </div>

            <div className="px-6 py-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">Department</label>
                <select value={formDeptId} onChange={(e) => setFormDeptId(e.target.value)} className="mt-2 w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Select Department</option>
                  {departments.map((dept) => (
                    <option key={dept.id} value={dept.id.toString()}>{dept.department_name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">Subject Code</label>
                <input value={formCode} onChange={(e) => setFormCode(e.target.value)} placeholder="e.g. MATH101" className="mt-2 w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">Subject Name</label>
                <input value={formName} onChange={(e) => setFormName(e.target.value)} placeholder="e.g. Calculus I" className="mt-2 w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">Units</label>
                <input type="number" value={formUnits} onChange={(e) => setFormUnits(e.target.value)} placeholder="e.g. 3" min="1" className="mt-2 w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>

              {formError && <p className="text-sm text-red-600 dark:text-red-400">{formError}</p>}
            </div>

            <div className="flex flex-col gap-3 px-6 pb-6 pt-2 sm:flex-row sm:justify-end">
              <button onClick={closeModal} disabled={submitting} className="w-full sm:w-auto px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition disabled:opacity-50">Cancel</button>
              <button onClick={saveSubject} disabled={submitting} className="w-full sm:w-auto inline-flex justify-center items-center px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition disabled:opacity-50">{submitting ? "Saving..." : modalMode === 'create' ? 'Create' : 'Save changes'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Display_Sub;

